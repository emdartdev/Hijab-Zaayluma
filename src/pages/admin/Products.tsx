import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Loader2, Package, Image } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  is_active: boolean;
  created_at: string;
}

interface ProductColor {
  id: string;
  product_id: string;
  color_name: string;
  color_code: string | null;
  image_url: string | null;
}

interface ProductSize {
  id: string;
  product_color_id: string;
  size_name: string;
  stock: number;
  price_adjustment: number;
}

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [colors, setColors] = useState<ProductColor[]>([]);
  const [sizes, setSizes] = useState<Record<string, ProductSize[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isColorDialogOpen, setIsColorDialogOpen] = useState(false);
  const [isSizeDialogOpen, setIsSizeDialogOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);

  // Form states
  const [productForm, setProductForm] = useState({ name: '', description: '', base_price: '' });
  const [colorForm, setColorForm] = useState({ color_name: '', color_code: '#000000' });
  const [sizeForm, setSizeForm] = useState({ size_name: '', stock: '', price_adjustment: '0' });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      fetchProductColors(selectedProduct.id);
    }
  }, [selectedProduct]);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('প্রোডাক্ট লোড করতে সমস্যা হয়েছে');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProductColors = async (productId: string) => {
    try {
      const { data, error } = await supabase
        .from('product_colors')
        .select('*')
        .eq('product_id', productId);

      if (error) throw error;
      setColors(data || []);

      // Fetch sizes for each color
      const sizeData: Record<string, ProductSize[]> = {};
      for (const color of data || []) {
        const { data: colorSizes } = await supabase
          .from('product_sizes')
          .select('*')
          .eq('product_color_id', color.id);
        sizeData[color.id] = colorSizes || [];
      }
      setSizes(sizeData);
    } catch (error) {
      console.error('Error fetching colors:', error);
    }
  };

  const handleSaveProduct = async () => {
    if (!productForm.name || !productForm.base_price) {
      toast.error('নাম এবং মূল্য আবশ্যক');
      return;
    }

    setIsSaving(true);
    try {
      if (selectedProduct) {
        const { error } = await supabase
          .from('products')
          .update({
            name: productForm.name,
            description: productForm.description,
            base_price: parseFloat(productForm.base_price),
          })
          .eq('id', selectedProduct.id);

        if (error) throw error;
        toast.success('প্রোডাক্ট আপডেট হয়েছে');
      } else {
        const { error } = await supabase.from('products').insert({
          name: productForm.name,
          description: productForm.description,
          base_price: parseFloat(productForm.base_price),
        });

        if (error) throw error;
        toast.success('প্রোডাক্ট তৈরি হয়েছে');
      }

      setIsDialogOpen(false);
      setProductForm({ name: '', description: '', base_price: '' });
      setSelectedProduct(null);
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error('প্রোডাক্ট সেভ করতে সমস্যা হয়েছে');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('আপনি কি নিশ্চিত?')) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      toast.success('প্রোডাক্ট ডিলিট হয়েছে');
      fetchProducts();
      if (selectedProduct?.id === id) setSelectedProduct(null);
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('প্রোডাক্ট ডিলিট করতে সমস্যা হয়েছে');
    }
  };

  const handleSaveColor = async () => {
    if (!selectedProduct || !colorForm.color_name) {
      toast.error('রঙের নাম আবশ্যক');
      return;
    }

    setIsSaving(true);
    try {
      let imageUrl = null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${selectedProduct.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);

        imageUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from('product_colors').insert({
        product_id: selectedProduct.id,
        color_name: colorForm.color_name,
        color_code: colorForm.color_code,
        image_url: imageUrl,
      });

      if (error) throw error;
      toast.success('রঙ যোগ হয়েছে');
      setIsColorDialogOpen(false);
      setColorForm({ color_name: '', color_code: '#000000' });
      setImageFile(null);
      fetchProductColors(selectedProduct.id);
    } catch (error) {
      console.error('Error saving color:', error);
      toast.error('রঙ সেভ করতে সমস্যা হয়েছে');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSize = async () => {
    if (!selectedColor || !sizeForm.size_name || !sizeForm.stock) {
      toast.error('সাইজ এবং স্টক আবশ্যক');
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.from('product_sizes').insert({
        product_color_id: selectedColor.id,
        size_name: sizeForm.size_name,
        stock: parseInt(sizeForm.stock),
        price_adjustment: parseFloat(sizeForm.price_adjustment) || 0,
      });

      if (error) throw error;
      toast.success('সাইজ যোগ হয়েছে');
      setIsSizeDialogOpen(false);
      setSizeForm({ size_name: '', stock: '', price_adjustment: '0' });
      if (selectedProduct) fetchProductColors(selectedProduct.id);
    } catch (error) {
      console.error('Error saving size:', error);
      toast.error('সাইজ সেভ করতে সমস্যা হয়েছে');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteColor = async (colorId: string) => {
    if (!confirm('আপনি কি নিশ্চিত? এই রঙের সব সাইজও ডিলিট হবে।')) return;

    try {
      const { error } = await supabase.from('product_colors').delete().eq('id', colorId);
      if (error) throw error;
      toast.success('রঙ ডিলিট হয়েছে');
      if (selectedProduct) fetchProductColors(selectedProduct.id);
    } catch (error) {
      console.error('Error deleting color:', error);
      toast.error('রঙ ডিলিট করতে সমস্যা হয়েছে');
    }
  };

  const handleDeleteSize = async (sizeId: string) => {
    if (!confirm('আপনি কি নিশ্চিত?')) return;

    try {
      const { error } = await supabase.from('product_sizes').delete().eq('id', sizeId);
      if (error) throw error;
      toast.success('সাইজ ডিলিট হয়েছে');
      if (selectedProduct) fetchProductColors(selectedProduct.id);
    } catch (error) {
      console.error('Error deleting size:', error);
      toast.error('সাইজ ডিলিট করতে সমস্যা হয়েছে');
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">প্রোডাক্ট ম্যানেজমেন্ট</h1>
          <p className="text-muted-foreground">প্রোডাক্ট, রঙ এবং সাইজ পরিচালনা করুন</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setSelectedProduct(null);
              setProductForm({ name: '', description: '', base_price: '' });
            }}>
              <Plus className="w-4 h-4 mr-2" />
              নতুন প্রোডাক্ট
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedProduct ? 'প্রোডাক্ট এডিট করুন' : 'নতুন প্রোডাক্ট'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>প্রোডাক্টের নাম</Label>
                <Input
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="হিজাব নাম"
                />
              </div>
              <div>
                <Label>বিবরণ</Label>
                <Input
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="প্রোডাক্টের বিবরণ"
                />
              </div>
              <div>
                <Label>মূল মূল্য (৳)</Label>
                <Input
                  type="number"
                  value={productForm.base_price}
                  onChange={(e) => setProductForm({ ...productForm, base_price: e.target.value })}
                  placeholder="0"
                />
              </div>
              <Button onClick={handleSaveProduct} disabled={isSaving} className="w-full">
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {selectedProduct ? 'আপডেট করুন' : 'তৈরি করুন'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Products List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              প্রোডাক্ট লিস্ট
            </CardTitle>
          </CardHeader>
          <CardContent>
            {products.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">কোনো প্রোডাক্ট নেই</p>
            ) : (
              <ul className="space-y-2">
                {products.map((product) => (
                  <li
                    key={product.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedProduct?.id === product.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedProduct(product)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">{product.name}</p>
                        <p className="text-sm text-muted-foreground">৳{product.base_price}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProduct(product);
                            setProductForm({
                              name: product.name,
                              description: product.description || '',
                              base_price: product.base_price.toString(),
                            });
                            setIsDialogOpen(true);
                          }}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteProduct(product.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Colors & Sizes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Image className="w-5 h-5" />
                রঙ এবং সাইজ
              </span>
              {selectedProduct && (
                <Dialog open={isColorDialogOpen} onOpenChange={setIsColorDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-1" />
                      রঙ যোগ করুন
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>নতুন রঙ যোগ করুন</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                      <div>
                        <Label>রঙের নাম</Label>
                        <Input
                          value={colorForm.color_name}
                          onChange={(e) => setColorForm({ ...colorForm, color_name: e.target.value })}
                          placeholder="যেমন: গোলাপী"
                        />
                      </div>
                      <div>
                        <Label>রঙ কোড</Label>
                        <div className="flex gap-2">
                          <Input
                            type="color"
                            value={colorForm.color_code}
                            onChange={(e) => setColorForm({ ...colorForm, color_code: e.target.value })}
                            className="w-16 h-10 p-1"
                          />
                          <Input
                            value={colorForm.color_code}
                            onChange={(e) => setColorForm({ ...colorForm, color_code: e.target.value })}
                            placeholder="#000000"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>ছবি</Label>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                        />
                      </div>
                      <Button onClick={handleSaveColor} disabled={isSaving} className="w-full">
                        {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        রঙ যোগ করুন
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedProduct ? (
              <p className="text-muted-foreground text-center py-8">
                একটি প্রোডাক্ট সিলেক্ট করুন
              </p>
            ) : colors.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">কোনো রঙ নেই</p>
            ) : (
              <div className="space-y-4">
                {colors.map((color) => (
                  <div key={color.id} className="border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full border"
                          style={{ backgroundColor: color.color_code || '#ccc' }}
                        />
                        <span className="font-medium">{color.color_name}</span>
                      </div>
                      <div className="flex gap-2">
                        <Dialog open={isSizeDialogOpen && selectedColor?.id === color.id} onOpenChange={(open) => {
                          setIsSizeDialogOpen(open);
                          if (open) setSelectedColor(color);
                        }}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              <Plus className="w-3 h-3 mr-1" />
                              সাইজ
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>নতুন সাইজ যোগ করুন</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 mt-4">
                              <div>
                                <Label>সাইজ</Label>
                                <Input
                                  value={sizeForm.size_name}
                                  onChange={(e) => setSizeForm({ ...sizeForm, size_name: e.target.value })}
                                  placeholder="যেমন: M, L, XL"
                                />
                              </div>
                              <div>
                                <Label>স্টক</Label>
                                <Input
                                  type="number"
                                  value={sizeForm.stock}
                                  onChange={(e) => setSizeForm({ ...sizeForm, stock: e.target.value })}
                                  placeholder="0"
                                />
                              </div>
                              <div>
                                <Label>মূল্য সমন্বয় (৳)</Label>
                                <Input
                                  type="number"
                                  value={sizeForm.price_adjustment}
                                  onChange={(e) => setSizeForm({ ...sizeForm, price_adjustment: e.target.value })}
                                  placeholder="0"
                                />
                              </div>
                              <Button onClick={handleSaveSize} disabled={isSaving} className="w-full">
                                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                সাইজ যোগ করুন
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => handleDeleteColor(color.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    {color.image_url && (
                      <img
                        src={color.image_url}
                        alt={color.color_name}
                        className="w-16 h-16 object-cover rounded mb-2"
                      />
                    )}
                    {sizes[color.id]?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {sizes[color.id].map((size) => (
                          <div
                            key={size.id}
                            className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-sm"
                          >
                            <span>{size.size_name}</span>
                            <span className="text-muted-foreground">({size.stock})</span>
                            <button
                              onClick={() => handleDeleteSize(size.id)}
                              className="text-destructive hover:text-destructive/80 ml-1"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Products;
