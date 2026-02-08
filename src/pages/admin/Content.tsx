import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pencil, Loader2, FileText, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Json } from '@/integrations/supabase/types';

interface ContentSection {
  id: string;
  section_key: string;
  title: string | null;
  subtitle: string | null;
  content_text: string | null;
  image_url: string | null;
  button_text: string | null;
  button_link: string | null;
  display_order: number;
  is_visible: boolean;
  metadata: Json | null;
  created_at: string;
}

const sectionLabels: Record<string, string> = {
  hero: 'হিরো সেকশন',
  problem: 'সমস্যা সেকশন',
  solution: 'সমাধান সেকশন',
  products: 'প্রোডাক্ট সেকশন',
  trust: 'বিশ্বাস সেকশন',
  footer: 'ফুটার সেকশন',
};

// Metadata types for different sections
interface Problem {
  icon: string;
  text: string;
}

interface Solution {
  icon: string;
  title: string;
  description: string;
}

interface Testimonial {
  name: string;
  review: string;
  rating: number;
  avatar: string;
}

interface Stat {
  value: string;
  label: string;
}

interface HeroMetadata {
  badge_text?: string;
  whatsapp_number?: string;
  trust_badges?: Array<{ icon: string; text: string }>;
  floating_tags?: Array<{ text: string; position: string }>;
  youtube_url?: string;
}

interface FooterMetadata {
  brand_name?: string;
  brand_description?: string;
  phone_numbers?: string[];
  address?: string;
}

const Content = () => {
  const [sections, setSections] = useState<ContentSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<ContentSection | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    content_text: '',
    button_text: '',
    button_link: '',
    is_visible: true,
  });

  // Metadata states
  const [problems, setProblems] = useState<Problem[]>([]);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  const [heroMeta, setHeroMeta] = useState<HeroMetadata>({});
  const [footerMeta, setFooterMeta] = useState<FooterMetadata>({});

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    try {
      const { data, error } = await supabase
        .from('content_sections')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setSections(data || []);
    } catch (error) {
      console.error('Error fetching sections:', error);
      toast.error('কন্টেন্ট লোড করতে সমস্যা হয়েছে');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (section: ContentSection) => {
    setSelectedSection(section);
    setForm({
      title: section.title || '',
      subtitle: section.subtitle || '',
      content_text: section.content_text || '',
      button_text: section.button_text || '',
      button_link: section.button_link || '',
      is_visible: section.is_visible,
    });
    setImageFile(null);

    // Parse metadata based on section type
    const meta = section.metadata as Record<string, unknown> | null;
    if (section.section_key === 'problem') {
      setProblems((meta?.problems as Problem[]) || []);
    } else if (section.section_key === 'solution') {
      setSolutions((meta?.solutions as Solution[]) || []);
    } else if (section.section_key === 'trust') {
      setTestimonials((meta?.testimonials as Testimonial[]) || []);
      setStats((meta?.stats as Stat[]) || []);
    } else if (section.section_key === 'hero') {
      setHeroMeta({
        badge_text: (meta?.badge_text as string) || '',
        whatsapp_number: (meta?.whatsapp_number as string) || '',
        trust_badges: (meta?.trust_badges as HeroMetadata['trust_badges']) || [],
        floating_tags: (meta?.floating_tags as HeroMetadata['floating_tags']) || [],
      });
    } else if (section.section_key === 'footer') {
      setFooterMeta({
        brand_name: (meta?.brand_name as string) || '',
        brand_description: (meta?.brand_description as string) || '',
        phone_numbers: (meta?.phone_numbers as string[]) || [],
        address: (meta?.address as string) || '',
      });
    }

    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!selectedSection) return;

    setIsSaving(true);
    try {
      let imageUrl = selectedSection.image_url;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${selectedSection.section_key}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('content-images')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('content-images')
          .getPublicUrl(fileName);

        imageUrl = urlData.publicUrl;
      }

      // Build metadata based on section type
      let metadata: Json = selectedSection.metadata || {};
      if (selectedSection.section_key === 'problem') {
        metadata = { problems } as unknown as Json;
      } else if (selectedSection.section_key === 'solution') {
        metadata = { solutions } as unknown as Json;
      } else if (selectedSection.section_key === 'trust') {
        metadata = { testimonials, stats } as unknown as Json;
      } else if (selectedSection.section_key === 'hero') {
        metadata = heroMeta as unknown as Json;
      } else if (selectedSection.section_key === 'footer') {
        metadata = footerMeta as unknown as Json;
      }

      const { error } = await supabase
        .from('content_sections')
        .update({
          title: form.title || null,
          subtitle: form.subtitle || null,
          content_text: form.content_text || null,
          button_text: form.button_text || null,
          button_link: form.button_link || null,
          image_url: imageUrl,
          is_visible: form.is_visible,
          metadata,
        })
        .eq('id', selectedSection.id);

      if (error) throw error;
      toast.success('কন্টেন্ট আপডেট হয়েছে');
      setIsDialogOpen(false);
      fetchSections();
    } catch (error) {
      console.error('Error saving section:', error);
      toast.error('কন্টেন্ট সেভ করতে সমস্যা হয়েছে');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleVisibility = async (id: string, isVisible: boolean) => {
    try {
      const { error } = await supabase
        .from('content_sections')
        .update({ is_visible: isVisible })
        .eq('id', id);

      if (error) throw error;
      toast.success(isVisible ? 'সেকশন দৃশ্যমান' : 'সেকশন লুকানো হয়েছে');
      fetchSections();
    } catch (error) {
      console.error('Error toggling visibility:', error);
      toast.error('আপডেট করতে সমস্যা হয়েছে');
    }
  };

  // Helper functions for metadata editing
  const addProblem = () => setProblems([...problems, { icon: '❌', text: '' }]);
  const removeProblem = (index: number) => setProblems(problems.filter((_, i) => i !== index));
  const updateProblem = (index: number, field: keyof Problem, value: string) => {
    const updated = [...problems];
    updated[index] = { ...updated[index], [field]: value };
    setProblems(updated);
  };

  const addSolution = () => setSolutions([...solutions, { icon: '✅', title: '', description: '' }]);
  const removeSolution = (index: number) => setSolutions(solutions.filter((_, i) => i !== index));
  const updateSolution = (index: number, field: keyof Solution, value: string) => {
    const updated = [...solutions];
    updated[index] = { ...updated[index], [field]: value };
    setSolutions(updated);
  };

  const addTestimonial = () => setTestimonials([...testimonials, { name: '', review: '', rating: 5, avatar: '👩' }]);
  const removeTestimonial = (index: number) => setTestimonials(testimonials.filter((_, i) => i !== index));
  const updateTestimonial = (index: number, field: keyof Testimonial, value: string | number) => {
    const updated = [...testimonials];
    updated[index] = { ...updated[index], [field]: value };
    setTestimonials(updated);
  };

  const addStat = () => setStats([...stats, { value: '', label: '' }]);
  const removeStat = (index: number) => setStats(stats.filter((_, i) => i !== index));
  const updateStat = (index: number, field: keyof Stat, value: string) => {
    const updated = [...stats];
    updated[index] = { ...updated[index], [field]: value };
    setStats(updated);
  };

  const renderMetadataEditor = () => {
    if (!selectedSection) return null;

    switch (selectedSection.section_key) {
      case 'problem':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">সমস্যা লিস্ট</Label>
              <Button type="button" variant="outline" size="sm" onClick={addProblem}>
                <Plus className="w-4 h-4 mr-1" /> যোগ করুন
              </Button>
            </div>
            {problems.map((problem, index) => (
              <div key={index} className="flex gap-2 items-start bg-muted/50 p-3 rounded-lg">
                <Input
                  value={problem.icon}
                  onChange={(e) => updateProblem(index, 'icon', e.target.value)}
                  placeholder="আইকন"
                  className="w-16"
                />
                <Input
                  value={problem.text}
                  onChange={(e) => updateProblem(index, 'text', e.target.value)}
                  placeholder="সমস্যার বর্ণনা"
                  className="flex-1"
                />
                <Button type="button" variant="ghost" size="icon" onClick={() => removeProblem(index)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        );

      case 'solution':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">সমাধান লিস্ট</Label>
              <Button type="button" variant="outline" size="sm" onClick={addSolution}>
                <Plus className="w-4 h-4 mr-1" /> যোগ করুন
              </Button>
            </div>
            {solutions.map((solution, index) => (
              <div key={index} className="bg-muted/50 p-3 rounded-lg space-y-2">
                <div className="flex gap-2">
                  <Input
                    value={solution.icon}
                    onChange={(e) => updateSolution(index, 'icon', e.target.value)}
                    placeholder="আইকন"
                    className="w-16"
                  />
                  <Input
                    value={solution.title}
                    onChange={(e) => updateSolution(index, 'title', e.target.value)}
                    placeholder="শিরোনাম"
                    className="flex-1"
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeSolution(index)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
                <Input
                  value={solution.description}
                  onChange={(e) => updateSolution(index, 'description', e.target.value)}
                  placeholder="বিবরণ"
                />
              </div>
            ))}
          </div>
        );

      case 'trust':
        return (
          <Tabs defaultValue="testimonials" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="testimonials">রিভিউ</TabsTrigger>
              <TabsTrigger value="stats">পরিসংখ্যান</TabsTrigger>
            </TabsList>
            <TabsContent value="testimonials" className="space-y-4 mt-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">কাস্টমার রিভিউ</Label>
                <Button type="button" variant="outline" size="sm" onClick={addTestimonial}>
                  <Plus className="w-4 h-4 mr-1" /> যোগ করুন
                </Button>
              </div>
              {testimonials.map((testimonial, index) => (
                <div key={index} className="bg-muted/50 p-3 rounded-lg space-y-2">
                  <div className="flex gap-2">
                    <Input
                      value={testimonial.avatar}
                      onChange={(e) => updateTestimonial(index, 'avatar', e.target.value)}
                      placeholder="অ্যাভাটার"
                      className="w-16"
                    />
                    <Input
                      value={testimonial.name}
                      onChange={(e) => updateTestimonial(index, 'name', e.target.value)}
                      placeholder="নাম"
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      value={testimonial.rating}
                      onChange={(e) => updateTestimonial(index, 'rating', parseInt(e.target.value) || 5)}
                      placeholder="রেটিং"
                      className="w-20"
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeTestimonial(index)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                  <Textarea
                    value={testimonial.review}
                    onChange={(e) => updateTestimonial(index, 'review', e.target.value)}
                    placeholder="রিভিউ"
                    rows={2}
                  />
                </div>
              ))}
            </TabsContent>
            <TabsContent value="stats" className="space-y-4 mt-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">পরিসংখ্যান</Label>
                <Button type="button" variant="outline" size="sm" onClick={addStat}>
                  <Plus className="w-4 h-4 mr-1" /> যোগ করুন
                </Button>
              </div>
              {stats.map((stat, index) => (
                <div key={index} className="flex gap-2 items-center bg-muted/50 p-3 rounded-lg">
                  <Input
                    value={stat.value}
                    onChange={(e) => updateStat(index, 'value', e.target.value)}
                    placeholder="মান (যেমন: ৫০০০+)"
                    className="w-32"
                  />
                  <Input
                    value={stat.label}
                    onChange={(e) => updateStat(index, 'label', e.target.value)}
                    placeholder="লেবেল"
                    className="flex-1"
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeStat(index)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        );

      case 'hero':
        return (
          <div className="space-y-4">
            <Label className="text-base font-semibold">হিরো সেটিংস</Label>
            <div>
              <Label>ব্যাজ টেক্সট</Label>
              <Input
                value={heroMeta.badge_text || ''}
                onChange={(e) => setHeroMeta({ ...heroMeta, badge_text: e.target.value })}
                placeholder="নতুন কালেকশন এসে গেছে!"
              />
            </div>
            <div>
              <Label>WhatsApp নম্বর</Label>
              <Input
                value={heroMeta.whatsapp_number || ''}
                onChange={(e) => setHeroMeta({ ...heroMeta, whatsapp_number: e.target.value })}
                placeholder="8801XXXXXXXXX"
              />
            </div>
            <div>
              <Label>YouTube ভিডিও লিংক</Label>
              <Input
                value={heroMeta.youtube_url || ''}
                onChange={(e) => setHeroMeta({ ...heroMeta, youtube_url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </div>
          </div>
        );

      case 'footer':
        return (
          <div className="space-y-4">
            <Label className="text-base font-semibold">ফুটার সেটিংস</Label>
            <div>
              <Label>ব্র্যান্ড নাম</Label>
              <Input
                value={footerMeta.brand_name || ''}
                onChange={(e) => setFooterMeta({ ...footerMeta, brand_name: e.target.value })}
                placeholder="হিজাব হাউস"
              />
            </div>
            <div>
              <Label>ব্র্যান্ড বর্ণনা</Label>
              <Textarea
                value={footerMeta.brand_description || ''}
                onChange={(e) => setFooterMeta({ ...footerMeta, brand_description: e.target.value })}
                placeholder="প্রিমিয়াম কোয়ালিটির হিজাব..."
                rows={2}
              />
            </div>
            <div>
              <Label>ফোন নম্বর (কমা দিয়ে আলাদা করুন)</Label>
              <Input
                value={(footerMeta.phone_numbers || []).join(', ')}
                onChange={(e) => setFooterMeta({ 
                  ...footerMeta, 
                  phone_numbers: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                })}
                placeholder="+880 1XXX-XXXXXX, +880 1XXX-XXXXXX"
              />
            </div>
            <div>
              <Label>ঠিকানা</Label>
              <Input
                value={footerMeta.address || ''}
                onChange={(e) => setFooterMeta({ ...footerMeta, address: e.target.value })}
                placeholder="ঢাকা, বাংলাদেশ"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">কন্টেন্ট ম্যানেজমেন্ট</h1>
        <p className="text-muted-foreground">ল্যান্ডিং পেজের কন্টেন্ট পরিচালনা করুন</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sections.map((section) => (
          <Card key={section.id} className={!section.is_visible ? 'opacity-60' : ''}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <CardTitle className="text-lg">
                    {sectionLabels[section.section_key] || section.section_key}
                  </CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleVisibility(section.id, !section.is_visible)}
                    className="p-1 hover:bg-muted rounded"
                    title={section.is_visible ? 'লুকান' : 'দেখান'}
                  >
                    {section.is_visible ? (
                      <Eye className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-muted-foreground" />
                    )}
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {section.title && (
                <div>
                  <span className="text-sm text-muted-foreground">শিরোনাম: </span>
                  <span className="font-medium">{section.title}</span>
                </div>
              )}
              {section.subtitle && (
                <div>
                  <span className="text-sm text-muted-foreground">সাবটাইটেল: </span>
                  <span>{section.subtitle}</span>
                </div>
              )}
              {section.content_text && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {section.content_text}
                </p>
              )}
              {section.image_url && (
                <img
                  src={section.image_url}
                  alt={section.title || 'Section image'}
                  className="w-20 h-20 object-cover rounded"
                />
              )}
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2"
                onClick={() => handleEdit(section)}
              >
                <Pencil className="w-4 h-4 mr-2" />
                এডিট করুন
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedSection && (sectionLabels[selectedSection.section_key] || selectedSection.section_key)} এডিট করুন
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4 max-h-[70vh] overflow-y-auto pr-2">
            <div>
              <Label>শিরোনাম</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="সেকশনের শিরোনাম"
              />
            </div>
            <div>
              <Label>সাবটাইটেল</Label>
              <Input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="সেকশনের সাবটাইটেল"
              />
            </div>
            <div>
              <Label>কন্টেন্ট</Label>
              <Textarea
                value={form.content_text}
                onChange={(e) => setForm({ ...form, content_text: e.target.value })}
                placeholder="সেকশনের মূল কন্টেন্ট"
                rows={4}
              />
            </div>
            <div>
              <Label>ছবি</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
              {selectedSection?.image_url && !imageFile && (
                <img
                  src={selectedSection.image_url}
                  alt="Current"
                  className="w-20 h-20 object-cover rounded mt-2"
                />
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>বাটন টেক্সট</Label>
                <Input
                  value={form.button_text}
                  onChange={(e) => setForm({ ...form, button_text: e.target.value })}
                  placeholder="অর্ডার করুন"
                />
              </div>
              <div>
                <Label>বাটন লিংক</Label>
                <Input
                  value={form.button_link}
                  onChange={(e) => setForm({ ...form, button_link: e.target.value })}
                  placeholder="#order"
                />
              </div>
            </div>

            {/* Metadata Editor */}
            <div className="pt-4 border-t border-border">
              {renderMetadataEditor()}
            </div>

            <div className="flex items-center justify-between">
              <Label>দৃশ্যমান</Label>
              <Switch
                checked={form.is_visible}
                onCheckedChange={(checked) => setForm({ ...form, is_visible: checked })}
              />
            </div>
            <Button onClick={handleSave} disabled={isSaving} className="w-full">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              আপডেট করুন
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Content;
