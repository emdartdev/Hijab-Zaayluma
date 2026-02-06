import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Pencil, Trash2, Loader2, Ticket } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number | null;
  max_uses: number | null;
  used_count: number;
  expiry_date: string | null;
  is_active: boolean;
  created_at: string;
}

const Coupons = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    code: '',
    discount_type: 'percentage' as 'percentage' | 'fixed',
    discount_value: '',
    min_order_amount: '',
    max_uses: '',
    expiry_date: '',
    is_active: true,
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCoupons(data || []);
    } catch (error) {
      console.error('Error fetching coupons:', error);
      toast.error('কুপন লোড করতে সমস্যা হয়েছে');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      code: '',
      discount_type: 'percentage',
      discount_value: '',
      min_order_amount: '',
      max_uses: '',
      expiry_date: '',
      is_active: true,
    });
    setSelectedCoupon(null);
  };

  const handleSave = async () => {
    if (!form.code || !form.discount_value) {
      toast.error('কোড এবং ডিসকাউন্ট আবশ্যক');
      return;
    }

    setIsSaving(true);
    try {
      const couponData = {
        code: form.code.toUpperCase(),
        discount_type: form.discount_type,
        discount_value: parseFloat(form.discount_value),
        min_order_amount: form.min_order_amount ? parseFloat(form.min_order_amount) : null,
        max_uses: form.max_uses ? parseInt(form.max_uses) : null,
        expiry_date: form.expiry_date || null,
        is_active: form.is_active,
      };

      if (selectedCoupon) {
        const { error } = await supabase
          .from('coupons')
          .update(couponData)
          .eq('id', selectedCoupon.id);

        if (error) throw error;
        toast.success('কুপন আপডেট হয়েছে');
      } else {
        const { error } = await supabase.from('coupons').insert(couponData);

        if (error) throw error;
        toast.success('কুপন তৈরি হয়েছে');
      }

      setIsDialogOpen(false);
      resetForm();
      fetchCoupons();
    } catch (error: unknown) {
      console.error('Error saving coupon:', error);
      const errorMessage = error instanceof Error ? error.message : '';
      if (errorMessage.includes('duplicate')) {
        toast.error('এই কোড আগে থেকেই আছে');
      } else {
        toast.error('কুপন সেভ করতে সমস্যা হয়েছে');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('আপনি কি নিশ্চিত?')) return;

    try {
      const { error } = await supabase.from('coupons').delete().eq('id', id);
      if (error) throw error;
      toast.success('কুপন ডিলিট হয়েছে');
      fetchCoupons();
    } catch (error) {
      console.error('Error deleting coupon:', error);
      toast.error('কুপন ডিলিট করতে সমস্যা হয়েছে');
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('coupons')
        .update({ is_active: isActive })
        .eq('id', id);

      if (error) throw error;
      toast.success(isActive ? 'কুপন সক্রিয় হয়েছে' : 'কুপন নিষ্ক্রিয় হয়েছে');
      fetchCoupons();
    } catch (error) {
      console.error('Error toggling coupon:', error);
      toast.error('আপডেট করতে সমস্যা হয়েছে');
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return 'কোনো মেয়াদ নেই';
    return new Date(date).toLocaleDateString('bn-BD');
  };

  const isExpired = (date: string | null) => {
    if (!date) return false;
    return new Date(date) < new Date();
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">কুপন ম্যানেজমেন্ট</h1>
          <p className="text-muted-foreground">ডিসকাউন্ট কুপন তৈরি ও পরিচালনা করুন</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              নতুন কুপন
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedCoupon ? 'কুপন এডিট করুন' : 'নতুন কুপন'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>কুপন কোড</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SUMMER20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>ডিসকাউন্ট টাইপ</Label>
                  <Select
                    value={form.discount_type}
                    onValueChange={(value: 'percentage' | 'fixed') =>
                      setForm({ ...form, discount_type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">শতাংশ (%)</SelectItem>
                      <SelectItem value="fixed">নির্দিষ্ট (৳)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>ডিসকাউন্ট মান</Label>
                  <Input
                    type="number"
                    value={form.discount_value}
                    onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
                    placeholder={form.discount_type === 'percentage' ? '20' : '100'}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>সর্বনিম্ন অর্ডার (৳)</Label>
                  <Input
                    type="number"
                    value={form.min_order_amount}
                    onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })}
                    placeholder="ঐচ্ছিক"
                  />
                </div>
                <div>
                  <Label>সর্বোচ্চ ব্যবহার</Label>
                  <Input
                    type="number"
                    value={form.max_uses}
                    onChange={(e) => setForm({ ...form, max_uses: e.target.value })}
                    placeholder="সীমাহীন"
                  />
                </div>
              </div>
              <div>
                <Label>মেয়াদ শেষের তারিখ</Label>
                <Input
                  type="datetime-local"
                  value={form.expiry_date}
                  onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>সক্রিয়</Label>
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                />
              </div>
              <Button onClick={handleSave} disabled={isSaving} className="w-full">
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {selectedCoupon ? 'আপডেট করুন' : 'তৈরি করুন'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Coupons Grid */}
      {coupons.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            কোনো কুপন নেই
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((coupon) => (
            <Card key={coupon.id} className={!coupon.is_active || isExpired(coupon.expiry_date) ? 'opacity-60' : ''}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ticket className="w-5 h-5 text-primary" />
                    <CardTitle className="text-lg">{coupon.code}</CardTitle>
                  </div>
                  <Switch
                    checked={coupon.is_active}
                    onCheckedChange={(checked) => handleToggleActive(coupon.id, checked)}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">ডিসকাউন্ট:</span>
                  <span className="font-bold text-primary">
                    {coupon.discount_type === 'percentage'
                      ? `${coupon.discount_value}%`
                      : `৳${coupon.discount_value}`}
                  </span>
                </div>
                {coupon.min_order_amount && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">সর্বনিম্ন অর্ডার:</span>
                    <span>৳{coupon.min_order_amount}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">ব্যবহৃত:</span>
                  <span>
                    {coupon.used_count}
                    {coupon.max_uses ? ` / ${coupon.max_uses}` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">মেয়াদ:</span>
                  <span className={isExpired(coupon.expiry_date) ? 'text-destructive' : ''}>
                    {formatDate(coupon.expiry_date)}
                  </span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSelectedCoupon(coupon);
                      setForm({
                        code: coupon.code,
                        discount_type: coupon.discount_type,
                        discount_value: coupon.discount_value.toString(),
                        min_order_amount: coupon.min_order_amount?.toString() || '',
                        max_uses: coupon.max_uses?.toString() || '',
                        expiry_date: coupon.expiry_date || '',
                        is_active: coupon.is_active,
                      });
                      setIsDialogOpen(true);
                    }}
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    এডিট
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(coupon.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Coupons;
