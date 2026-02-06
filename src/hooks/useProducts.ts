import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Product {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  is_active: boolean;
  created_at: string;
}

export interface ProductColor {
  id: string;
  product_id: string;
  color_name: string;
  color_code: string | null;
  image_url: string | null;
}

export interface ProductSize {
  id: string;
  product_color_id: string;
  size_name: string;
  stock: number;
  price_adjustment: number;
}

export interface ProductWithDetails extends Product {
  colors: (ProductColor & { sizes: ProductSize[] })[];
}

export const useProducts = () => {
  return useQuery({
    queryKey: ['products'],
    queryFn: async (): Promise<ProductWithDetails[]> => {
      // Fetch active products
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (productsError) throw productsError;
      if (!products?.length) return [];

      // Fetch colors for all products
      const productIds = products.map(p => p.id);
      const { data: colors, error: colorsError } = await supabase
        .from('product_colors')
        .select('*')
        .in('product_id', productIds);

      if (colorsError) throw colorsError;

      // Fetch sizes for all colors
      const colorIds = colors?.map(c => c.id) || [];
      const { data: sizes, error: sizesError } = await supabase
        .from('product_sizes')
        .select('*')
        .in('product_color_id', colorIds);

      if (sizesError) throw sizesError;

      // Combine data
      return products.map(product => ({
        ...product,
        colors: (colors || [])
          .filter(c => c.product_id === product.id)
          .map(color => ({
            ...color,
            sizes: (sizes || []).filter(s => s.product_color_id === color.id)
          }))
      }));
    },
  });
};

export const useProduct = (productId: string | undefined) => {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: async (): Promise<ProductWithDetails | null> => {
      if (!productId) return null;

      const { data: product, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .eq('is_active', true)
        .maybeSingle();

      if (productError) throw productError;
      if (!product) return null;

      const { data: colors, error: colorsError } = await supabase
        .from('product_colors')
        .select('*')
        .eq('product_id', productId);

      if (colorsError) throw colorsError;

      const colorIds = colors?.map(c => c.id) || [];
      const { data: sizes, error: sizesError } = await supabase
        .from('product_sizes')
        .select('*')
        .in('product_color_id', colorIds);

      if (sizesError) throw sizesError;

      return {
        ...product,
        colors: (colors || []).map(color => ({
          ...color,
          sizes: (sizes || []).filter(s => s.product_color_id === color.id)
        }))
      };
    },
    enabled: !!productId,
  });
};
