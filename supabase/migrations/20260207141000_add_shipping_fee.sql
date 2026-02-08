-- Add shipping_fee column to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_fee DECIMAL(10,2) DEFAULT 0;

-- Drop all variants of create_new_order to avoid conflicts
DROP FUNCTION IF EXISTS public.create_new_order(text, text, text, jsonb, numeric, numeric, text, text);
DROP FUNCTION IF EXISTS public.create_new_order(text, text, text, jsonb, numeric, numeric, text, text, numeric);

-- Recreate the function with shipping_fee parameter
CREATE OR REPLACE FUNCTION public.create_new_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_items jsonb,
  p_total_price numeric,
  p_discount_amount numeric DEFAULT 0,
  p_coupon_id text DEFAULT NULL,
  p_notes text DEFAULT NULL,
  p_shipping_fee numeric DEFAULT 0
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_coupon_uuid uuid;
  v_item jsonb;
  v_product_size_id uuid;
  v_quantity integer;
  v_current_stock integer;
BEGIN
  -- Cast coupon ID to UUID if provided
  v_coupon_uuid := NULLIF(p_coupon_id, '')::uuid;

  -- 1. Insert the main order record
  INSERT INTO orders (
    customer_name,
    customer_phone,
    customer_address,
    total_price,
    discount_amount,
    coupon_id,
    notes,
    shipping_fee,
    status
  ) VALUES (
    p_customer_name,
    p_customer_phone,
    p_customer_address,
    p_total_price,
    p_discount_amount,
    v_coupon_uuid,
    p_notes,
    p_shipping_fee,
    'pending'
  )
  RETURNING id INTO v_order_id;

  -- 2. Loop through items and process each
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_size_id := (v_item->>'product_size_id')::uuid;
    v_quantity := (v_item->>'quantity')::integer;

    -- Check stock
    SELECT stock INTO v_current_stock
    FROM product_sizes
    WHERE id = v_product_size_id;

    IF v_current_stock IS NULL THEN
      RAISE EXCEPTION 'Product size not found for ID %', v_product_size_id;
    END IF;

    IF v_current_stock < v_quantity THEN
      RAISE EXCEPTION 'Insufficient stock for product size %', v_product_size_id;
    END IF;

    -- Update stock
    UPDATE product_sizes
    SET stock = stock - v_quantity
    WHERE id = v_product_size_id;

    -- Insert into order_items
    INSERT INTO order_items (
      order_id,
      product_size_id,
      quantity,
      unit_price,
      total_price
    ) VALUES (
      v_order_id,
      v_product_size_id,
      v_quantity,
      (v_item->>'unit_price')::numeric,
      (v_item->>'total_price')::numeric
    );
  END LOOP;

  -- 3. Update coupon usage if applicable
  IF v_coupon_uuid IS NOT NULL THEN
    UPDATE coupons
    SET used_count = used_count + 1
    WHERE id = v_coupon_uuid;
  END IF;

  -- Return the created order details
  RETURN (
    SELECT row_to_json(orders)
    FROM orders
    WHERE id = v_order_id
  );
END;
$$;

-- Force PostgREST to reload its schema cache
NOTIFY pgrst, 'reload schema';
