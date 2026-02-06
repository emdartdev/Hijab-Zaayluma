-- Create a secure function to handle order creation
CREATE OR REPLACE FUNCTION public.create_new_order(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_address TEXT,
  p_product_size_id UUID,
  p_quantity INTEGER,
  p_unit_price DECIMAL,
  p_total_price DECIMAL,
  p_discount_amount DECIMAL DEFAULT 0,
  p_coupon_id UUID DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS SETOF public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_current_stock INTEGER;
BEGIN
  -- 1. Check stock if product_size_id is provided
  IF p_product_size_id IS NOT NULL THEN
    SELECT stock INTO v_current_stock
    FROM public.product_sizes
    WHERE id = p_product_size_id;

    IF v_current_stock IS NULL THEN
      RAISE EXCEPTION 'Product size not found';
    END IF;

    IF v_current_stock < p_quantity THEN
      RAISE EXCEPTION 'Insufficient stock';
    END IF;

    -- Update stock
    UPDATE public.product_sizes
    SET stock = stock - p_quantity
    WHERE id = p_product_size_id;
  END IF;

  -- 2. Update coupon usage if coupon_id is provided
  IF p_coupon_id IS NOT NULL THEN
    UPDATE public.coupons
    SET used_count = used_count + 1
    WHERE id = p_coupon_id;
  END IF;

  -- 3. Insert order
  RETURN QUERY
  INSERT INTO public.orders (
    customer_name,
    customer_phone,
    customer_address,
    product_size_id,
    quantity,
    unit_price,
    total_price,
    discount_amount,
    coupon_id,
    notes,
    status
  )
  VALUES (
    p_customer_name,
    p_customer_phone,
    p_customer_address,
    p_product_size_id,
    p_quantity,
    p_unit_price,
    p_total_price,
    p_discount_amount,
    p_coupon_id,
    p_notes,
    'pending'
  )
  RETURNING *;
END;
$$;
