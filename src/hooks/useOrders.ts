import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface OrderItemData {
  product_size_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface CreateOrderData {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  items: OrderItemData[];
  total_price: number;
  discount_amount?: number;
  shipping_fee?: number;
  coupon_id?: string;
  notes?: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  total_price: number;
  discount_amount: number | null;
  shipping_fee?: number;
  coupon_id: string | null;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  notes: string | null;
  quantity?: number;
  product_size_id?: string | null;
  created_at: string;
  updated_at: string;
}

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderData: CreateOrderData): Promise<Order> => {
      console.log('Creating order with data:', orderData);
      const { data, error } = await supabase
        .rpc('create_new_order', {
          p_customer_name: orderData.customer_name,
          p_customer_phone: orderData.customer_phone,
          p_customer_address: orderData.customer_address,
          p_items: orderData.items as any,
          p_total_price: orderData.total_price,
          p_discount_amount: orderData.discount_amount || 0,
          p_shipping_fee: orderData.shipping_fee || 0,
          p_coupon_id: orderData.coupon_id || null,
          p_notes: orderData.notes || null,
        })
        .single();

      if (error) throw error;
      return data as unknown as Order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};


export const trackOrder = async (
  orderNumber: string,
  phone: string
): Promise<{ success: boolean; order?: Order; error?: string }> => {
  // Clean phone number (remove spaces, dashes, etc.)
  const cleanPhone = phone.replace(/\D/g, '');
  
  // Try to find the order by number and phone (using various formats for phone)
  // Most commonly, numbers are stored with or without leading zero or with +88 prefix.
  // We'll try exact match first as it's the safest.
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('order_number', orderNumber.trim().toUpperCase())
    .or(`customer_phone.eq.${phone},customer_phone.eq.${cleanPhone},customer_phone.ilike.%${cleanPhone}`)
    .maybeSingle();

  if (error) {
    console.error('Track order error:', error);
    return { success: false, error: 'অর্ডার খুঁজতে সমস্যা হয়েছে' };
  }

  if (!data) {
    return { success: false, error: 'অর্ডার পাওয়া যায়নি। আইডি ও ফোন নম্বর চেক করুন।' };
  }

  return { success: true, order: data as Order };
};
