import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number | null;
  max_uses: number | null;
  used_count: number;
  expiry_date: string | null;
  is_active: boolean;
}

export const useCoupons = () => {
  return useQuery({
    queryKey: ['coupons'],
    queryFn: async (): Promise<Coupon[]> => {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('is_active', true)
        .or('expiry_date.is.null,expiry_date.gt.now()');

      if (error) throw error;
      return data || [];
    },
  });
};

export const validateCouponCode = async (
  code: string, 
  orderAmount: number
): Promise<{ valid: boolean; coupon?: Coupon; error?: string }> => {
  const { data: coupon, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    return { valid: false, error: 'কুপন যাচাই করতে সমস্যা হয়েছে' };
  }

  if (!coupon) {
    return { valid: false, error: 'কুপন কোড সঠিক নয়' };
  }

  // Check expiry
  if (coupon.expiry_date && new Date(coupon.expiry_date) < new Date()) {
    return { valid: false, error: 'কুপনের মেয়াদ শেষ' };
  }

  // Check usage limit
  if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
    return { valid: false, error: 'কুপনের সীমা শেষ' };
  }

  // Check minimum order amount
  if (coupon.min_order_amount && orderAmount < coupon.min_order_amount) {
    return { 
      valid: false, 
      error: `ন্যূনতম ৳${coupon.min_order_amount} অর্ডারে এই কুপন প্রযোজ্য` 
    };
  }

  return { valid: true, coupon };
};

export const calculateDiscount = (
  coupon: Coupon, 
  orderAmount: number
): number => {
  if (coupon.discount_type === 'percentage') {
    return Math.round((orderAmount * coupon.discount_value) / 100);
  }
  return Math.min(coupon.discount_value, orderAmount);
};
