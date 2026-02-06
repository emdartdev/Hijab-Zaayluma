-- Fix the permissive INSERT policy for orders by adding basic validation
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

CREATE POLICY "Anyone can create orders with valid data" ON public.orders
  FOR INSERT
  WITH CHECK (
    customer_name IS NOT NULL AND 
    customer_name != '' AND 
    customer_phone IS NOT NULL AND 
    customer_phone != '' AND
    customer_address IS NOT NULL AND
    customer_address != '' AND
    quantity > 0 AND
    total_price > 0
  );

-- Create storage bucket for product images
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for product images
CREATE POLICY "Anyone can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Admins can upload product images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'product-images' AND public.is_admin_or_above());

CREATE POLICY "Admins can update product images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'product-images' AND public.is_admin_or_above());

CREATE POLICY "Admins can delete product images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'product-images' AND public.is_admin_or_above());

-- Create storage bucket for content images
INSERT INTO storage.buckets (id, name, public)
VALUES ('content-images', 'content-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for content images
CREATE POLICY "Anyone can view content images"
ON storage.objects FOR SELECT
USING (bucket_id = 'content-images');

CREATE POLICY "Admins can upload content images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'content-images' AND public.is_admin_or_above());

CREATE POLICY "Admins can update content images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'content-images' AND public.is_admin_or_above());

CREATE POLICY "Admins can delete content images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'content-images' AND public.is_admin_or_above());