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
  coupon_id: string | null;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  notes: string | null;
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
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('order_number', orderNumber.toUpperCase())
    .eq('customer_phone', phone)
    .maybeSingle();

  if (error) {
    return { success: false, error: 'অর্ডার খুঁজতে সমস্যা হয়েছে' };
  }

  if (!data) {
    return { success: false, error: 'অর্ডার পাওয়া যায়নি। আইডি ও ফোন নম্বর চেক করুন।' };
  }

  return { success: true, order: data as Order };
};
