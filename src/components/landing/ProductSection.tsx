import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShoppingBag, MessageCircle, Check, Tag, Loader2, AlertCircle, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { useProducts, ProductWithDetails, ProductColor, ProductSize } from '@/hooks/useProducts';
import { validateCouponCode, calculateDiscount, Coupon } from '@/hooks/useCoupons';
import { useCreateOrder } from '@/hooks/useOrders';

interface OrderFormData {
  name: string;
  phone: string;
  address: string;
  couponCode: string;
}

const ProductSection = () => {
  const { data: products, isLoading: productsLoading, error: productsError } = useProducts();
  const createOrder = useCreateOrder();
  const navigate = useNavigate();

  const [currentProduct, setCurrentProduct] = useState<ProductWithDetails | null>(null);
  const [selectedColor, setSelectedColor] = useState<ProductColor & { sizes: ProductSize[] } | null>(null);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [cart, setCart] = useState<Array<{
    product: ProductWithDetails;
    color: ProductColor & { sizes: ProductSize[] };
    size: ProductSize;
    quantity: number;
  }>>([]);
  const [quantity, setQuantity] = useState(1);

  const [formData, setFormData] = useState<OrderFormData>({
    name: '',
    phone: '',
    address: '',
    couponCode: '',
  });
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const [shippingFee, setShippingFee] = useState(70); // Default Inside Dhaka


  // Set initial product and color when data loads
  useEffect(() => {
    if (products && products.length > 0 && !currentProduct) {
      const product = products[0];
      setCurrentProduct(product);
      if (product.colors.length > 0) {
        setSelectedColor(product.colors[0]);
      }
    }
  }, [products, currentProduct]);

  const currentStock = selectedSize?.stock ?? 0;
  const isOutOfStock = selectedSize && currentStock === 0;
  const basePrice = currentProduct?.base_price ?? 0;

  // Calculate cart totals
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.base_price * item.quantity), 0);
  const currentItemPrice = basePrice * quantity;
  const subtotalWithCurrent = cart.length > 0 ? (selectedSize ? cartSubtotal + currentItemPrice : cartSubtotal) : currentItemPrice;


  
  const discountAmount = appliedCoupon ? calculateDiscount(appliedCoupon, subtotalWithCurrent) : 0;
  const finalPrice = subtotalWithCurrent - discountAmount + shippingFee;


  const handleApplyCoupon = async () => {
    if (!formData.couponCode) return;

    setIsValidatingCoupon(true);
    const result = await validateCouponCode(formData.couponCode, subtotalWithCurrent);
    setIsValidatingCoupon(false);

    if (result.valid && result.coupon) {
      setAppliedCoupon(result.coupon);
      toast.success('কুপন প্রয়োগ হয়েছে! 🎉', {
        description: result.coupon.discount_type === 'percentage'
          ? `${result.coupon.discount_value}% ডিসকাউন্ট পেয়েছেন`
          : `৳${result.coupon.discount_value} ডিসকাউন্ট পেয়েছেন`,
      });
    } else {
      toast.error('কুপন সঠিক নয়', {
        description: result.error,
      });
    }
  };

  const addToCart = () => {
    if (!currentProduct || !selectedColor || !selectedSize) {
      toast.error('সাইজ সিলেক্ট করুন');
      return;
    }

    if (quantity > selectedSize.stock) {
      toast.error('পর্যাপ্ত স্টক নেই');
      return;
    }

    const existingItemIndex = cart.findIndex(item => item.size.id === selectedSize.id);
    if (existingItemIndex > -1) {
      const newCart = [...cart];
      newCart[existingItemIndex].quantity += quantity;
      setCart(newCart);
    } else {
      setCart([...cart, { product: currentProduct, color: selectedColor, size: selectedSize, quantity }]);
    }

    toast.success('কার্টে যোগ করা হয়েছে');
    setQuantity(1);
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    const itemsToOrder = [...cart];
    // If cart is empty, use the currently selected item
    if (itemsToOrder.length === 0) {
      if (!selectedSize || !selectedColor || !currentProduct) {
        toast.error('সাইজ সিলেক্ট করুন');
        return;
      }
      itemsToOrder.push({ product: currentProduct, color: selectedColor, size: selectedSize, quantity });
    }

    if (!formData.name || !formData.phone || !formData.address) {
      toast.error('সব তথ্য দিন', {
        description: 'নাম, ফোন ও ঠিকানা দেওয়া বাধ্যতামূলক',
      });
      return;
    }

    try {
      const order = await createOrder.mutateAsync({
        customer_name: formData.name,
        customer_phone: formData.phone,
        customer_address: formData.address,
        items: itemsToOrder.map(item => ({
          product_size_id: item.size.id,
          quantity: item.quantity,
          unit_price: item.product.base_price,
          total_price: item.product.base_price * item.quantity
        })),
        total_price: finalPrice,
        discount_amount: discountAmount,
        shipping_fee: shippingFee,
        coupon_id: appliedCoupon?.id,

        notes: itemsToOrder.map(item => `${item.product.name} (${item.color.color_name}, ${item.size.size_name}) x ${item.quantity}`).join(', '),
      });

      // Navigate to thank you page with order details
      navigate('/thank-you', {
        state: {
          orderNumber: order.order_number,
          customerName: formData.name,
          totalPrice: finalPrice,
        },
      });

      // Reset form and cart
      setFormData({ name: '', phone: '', address: '', couponCode: '' });
      setAppliedCoupon(null);
      setCart([]);
    } catch (error: any) {

      console.error('Order error:', error);
      toast.error('অর্ডার করতে সমস্যা হয়েছে', {
        description: error.message || 'অনুগ্রহ করে আবার চেষ্টা করুন',
      });
    }
  };

  const openWhatsApp = () => {
    const itemsText = cart.length > 0 
      ? cart.map(item => `${item.product.name} (${item.color.color_name}, ${item.size.size_name}) x ${item.quantity}`).join('\n')
      : `${currentProduct?.name} (${selectedColor?.color_name}, ${selectedSize?.size_name}) x ${quantity}`;

    const message = `হ্যালো! আমি হিজাব অর্ডার করতে চাই।
    
${itemsText}
দাম: ৳${finalPrice}
${appliedCoupon ? `কুপন: ${appliedCoupon.code}` : ''}`;

    window.open(`https://wa.me/8801XXXXXXXXX?text=${encodeURIComponent(message)}`, '_blank');
  };


  // Loading state
  if (productsLoading) {
    return (
      <section id="product" className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 flex justify-center items-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  // Error state
  if (productsError || !products?.length) {
    return (
      <section id="product" className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              প্রোডাক্ট লোড করতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।
            </p>
          </div>
        </div>
      </section>
    );
  }

  // No product selected yet
  if (!currentProduct || !selectedColor) {
    return null;
  }

  return (
    <section id="product" className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-4">
            আপনার পছন্দ অনুযায়ী বেছে নিন
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            কালার ও সাইজ সিলেক্ট করুন
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            {/* Product Image */}
            <div className="bg-card rounded-2xl p-4 shadow-card">
              <div className="aspect-[3/4] rounded-xl overflow-hidden bg-muted">
                {selectedColor.image_url ? (
                  <img
                    src={selectedColor.image_url}
                    alt={`${selectedColor.color_name} হিজাব`}
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-muted-foreground">ছবি নেই</span>
                  </div>
                )}
              </div>

              {/* Color swatches under image */}
              <div className="flex justify-center gap-2 mt-4 flex-wrap">
                {currentProduct.colors.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => {
                      setSelectedColor(color);
                      setSelectedSize(null);
                    }}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor.id === color.id
                        ? 'border-primary scale-110 ring-2 ring-primary/30'
                        : 'border-border hover:scale-105'
                      }`}
                    style={{ backgroundColor: color.color_code || '#ccc' }}
                    title={color.color_name}
                  />
                ))}
              </div>
            </div>

            {/* Product Options */}
            <div className="space-y-6">
              {/* Price Display */}
              <div className="bg-card rounded-2xl p-6 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-muted-foreground">ইউনিক ইউনিট মূল্য:</span>
                  <span className="text-3xl md:text-4xl font-bold text-primary">৳{basePrice}</span>
                </div>
              </div>


              {/* Color Selection */}
              <div className="bg-card rounded-2xl p-6 shadow-card">
                <Label className="text-foreground font-semibold mb-4 block">কালার সিলেক্ট করুন</Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2 md:gap-3">
                  {currentProduct.colors.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => {
                        setSelectedColor(color);
                        setSelectedSize(null);
                      }}
                      className={`flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all ${selectedColor.id === color.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                        }`}
                    >
                      <div
                        className="w-8 h-8 rounded-full border border-border/50 flex-shrink-0"
                        style={{ backgroundColor: color.color_code || '#ccc' }}
                      />
                      <span className="text-[10px] md:text-xs text-foreground font-medium truncate w-full text-center">{color.color_name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div className="bg-card rounded-2xl p-6 shadow-card">
                <Label className="text-foreground font-semibold mb-4 block">সাইজ সিলেক্ট করুন</Label>
                {selectedColor.sizes.length === 0 ? (
                  <p className="text-muted-foreground text-sm">এই কালারে কোনো সাইজ নেই</p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {selectedColor.sizes.map((size) => {
                      const isOut = size.stock === 0;

                      return (
                        <button
                          key={size.id}
                          onClick={() => !isOut && setSelectedSize(size)}
                          disabled={isOut}
                          className={`p-3 rounded-xl border-2 transition-all text-center ${selectedSize?.id === size.id
                              ? 'border-primary bg-primary/5'
                              : isOut
                                ? 'border-border bg-muted/50 opacity-50 cursor-not-allowed'
                                : 'border-border hover:border-primary/50'
                            }`}
                        >
                          <span className={`text-sm font-medium ${isOut ? 'text-muted-foreground' : 'text-foreground'}`}>
                            {size.size_name}
                          </span>
                          {isOut && <span className="block text-xs text-destructive mt-1">স্টক নেই</span>}
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedSize && !isOutOfStock && (
                  <div className="flex items-center gap-2 mt-4 text-trust text-sm">
                    <Check className="w-4 h-4" />
                    <span>{currentStock}টি স্টকে আছে</span>
                  </div>
                )}
              </div>

              {/* Sequential Flow: Quantity -> Cart/WhatsApp -> Order Form */}
              {selectedSize && !isOutOfStock && (
                <div className="space-y-6 bg-card rounded-2xl p-6 shadow-card">
                  {/* Quantity Selector */}
                  <div className="flex items-center gap-4">
                    <Label className="text-foreground font-semibold">পরিমাণ:</Label>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-full"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-bold text-lg">{quantity}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-full"
                        onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                        disabled={quantity >= currentStock}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <Button
                      variant="outline"
                      size="xl"
                      className="w-full gap-2"
                      onClick={addToCart}
                    >
                      <ShoppingCart className="w-5 h-5" />
                      কার্টে যোগ করুন
                    </Button>
                    <Button
                      variant="whatsapp"
                      size="lg"
                      className="w-full gap-2"
                      onClick={openWhatsApp}
                    >
                      <MessageCircle className="w-5 h-5" />
                      WhatsApp-এ জিজ্ঞেস করুন
                    </Button>
                  </div>
                </div>
              )}

              {/* Cart Overview */}
              {cart.length > 0 && (
                <div className="bg-card rounded-2xl p-6 shadow-card space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-primary" />
                    আপনার কার্ট ({cart.length})
                  </h3>
                  <div className="space-y-3">
                    {cart.map((item, index) => (
                      <div key={index} className="flex items-center justify-between gap-3 p-3 bg-muted/30 rounded-xl border border-border/50">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-16 rounded-md bg-muted overflow-hidden flex-shrink-0">
                            {item.color.image_url && (
                              <img src={item.color.image_url} alt="" className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{item.product.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.color.color_name}, {item.size.size_name} x {item.quantity}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-primary">৳{item.product.base_price * item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => removeFromCart(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Order Form (Only show when something is selected or in cart) */}
              {(selectedSize || cart.length > 0) && (
                <form onSubmit={handleSubmitOrder} className="bg-card rounded-2xl p-6 shadow-card space-y-4">
                  <h3 className="text-lg font-semibold text-foreground mb-4">অর্ডার তথ্য দিন</h3>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">আপনার নাম *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="সম্পূর্ণ নাম"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">মোবাইল নম্বর *</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="address">সম্পূর্ণ ঠিকানা *</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="বাসা, রাস্তা, এলাকা, জেলা"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="coupon">কুপন কোড (যদি থাকে)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="coupon"
                          value={formData.couponCode}
                          onChange={(e) => setFormData({ ...formData, couponCode: e.target.value })}
                          placeholder="WELCOME10"
                          disabled={!!appliedCoupon}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleApplyCoupon}
                          disabled={isValidatingCoupon || !!appliedCoupon}
                        >
                          {isValidatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : 'প্রয়োগ'}
                        </Button>
                      </div>
                    </div>

                    {/* Delivery Selection */}
                    <div className="space-y-3">
                      <Label className="text-foreground font-semibold">ডেলিভারি এলাকা *</Label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setShippingFee(70)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${shippingFee === 70
                              ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                              : 'border-border hover:border-primary/50'
                            }`}
                        >
                          <span className="text-sm font-bold">ঢাকার ভেতরে</span>
                          <span className="text-xs text-primary font-bold">৳৭০</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShippingFee(130)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${shippingFee === 130
                              ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                              : 'border-border hover:border-primary/50'
                            }`}
                        >
                          <span className="text-sm font-bold">ঢাকার বাইরে</span>
                          <span className="text-xs text-primary font-bold">৳১৩০</span>
                        </button>
                      </div>
                    </div>

                    {/* Order Summary */}
                    <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                      {cart.length > 0 ? (
                        cart.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                              {item.product.name} ({item.color.color_name}, {item.size.size_name}) x {item.quantity}
                            </span>
                            <span className="text-foreground">৳{item.product.base_price * item.quantity}</span>
                          </div>
                        ))
                      ) : (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {currentProduct.name} ({selectedColor?.color_name}, {selectedSize?.size_name}) x {quantity}
                          </span>
                          <span className="text-foreground">৳{basePrice * quantity}</span>
                        </div>
                      )}
                      
                      {appliedCoupon && (
                        <div className="flex justify-between text-sm text-trust">
                          <span>
                            ডিসকাউন্ট ({appliedCoupon.discount_type === 'percentage'
                              ? `${appliedCoupon.discount_value}%`
                              : `৳${appliedCoupon.discount_value}`})
                          </span>
                          <span>-৳{discountAmount}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">ডেলিভারি চার্জ</span>
                        <span className="text-foreground">৳{shippingFee}</span>
                      </div>
                      <div className="flex justify-between font-semibold pt-2 border-t border-border">
                        <span>মোট</span>
                        <span className="text-primary">৳{finalPrice}</span>
                      </div>
                    </div>

                    <div className="pt-4">
                      <Button
                        type="submit"
                        variant="hero"
                        size="xl"
                        className="w-full gap-2"
                        disabled={createOrder.isPending}
                      >
                        {createOrder.isPending ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <ShoppingBag className="w-5 h-5" />
                        )}
                        অর্ডার কনফার্ম করুন
                      </Button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductSection;

