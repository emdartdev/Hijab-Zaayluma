-- Drop ALL possible overloads of create_new_order to ensure a clean state
DROP FUNCTION IF EXISTS create_new_order(text, text, text, text, integer, numeric, numeric, numeric, text, text);
DROP FUNCTION IF EXISTS public.create_new_order(TEXT, TEXT, TEXT, UUID, INTEGER, DECIMAL, DECIMAL, DECIMAL, UUID, TEXT);
DROP FUNCTION IF EXISTS create_new_order(text, text, text, jsonb, numeric, numeric, text, text);
DROP FUNCTION IF EXISTS create_new_order(text, text, text, json, numeric, numeric, text, text);

-- Adjust orders table schema to support multi-item (making old columns nullable)
ALTER TABLE IF EXISTS public.orders ALTER COLUMN unit_price DROP NOT NULL;
ALTER TABLE IF EXISTS public.orders ALTER COLUMN quantity DROP NOT NULL;
ALTER TABLE IF EXISTS public.orders ALTER COLUMN product_size_id DROP NOT NULL;

-- Create order_items table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_size_id UUID NOT NULL REFERENCES public.product_sizes(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS and add basic policies if not already there
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Any admin role can view order items' AND tablename = 'order_items') THEN
    CREATE POLICY "Any admin role can view order items" ON public.order_items
      FOR SELECT TO authenticated
      USING (public.is_any_admin_role());
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can insert order items' AND tablename = 'order_items') THEN
    CREATE POLICY "Anyone can insert order items" ON public.order_items
      FOR INSERT
      WITH CHECK (true);
  END IF;
END $$;

-- Create the updated create_new_order function
CREATE OR REPLACE FUNCTION create_new_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_items jsonb, -- Expected: [{ "product_size_id": "uuid", "quantity": integer, "unit_price": numeric, "total_price": numeric }]
  p_total_price numeric,
  p_discount_amount numeric DEFAULT 0,
  p_coupon_id text DEFAULT NULL,
  p_notes text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_order_number text;
  v_coupon_uuid uuid;
  v_item jsonb;
  v_product_size_id uuid;
  v_quantity integer;
  v_current_stock integer;
BEGIN
  -- Cast coupon ID to UUID if provided
  v_coupon_uuid := NULLIF(p_coupon_id, '')::uuid;

  -- 1. Generate order number (HH-YYYYMMDD-XXXX)
  -- The trigger 'set_order_number' will handle this on insert, 
  -- but we can also manually set it if needed. 
  -- Actually, the table has a trigger 'set_order_number' as seen in the migration.
  
  -- 2. Insert the main order record
  -- For backward compatibility or simple tracking, we'll store the first item's ID in the main order table if it exists
  -- although moving forward we should rely on order_items.
  INSERT INTO orders (
    customer_name,
    customer_phone,
    customer_address,
    total_price,
    discount_amount,
    coupon_id,
    notes,
    status
  ) VALUES (
    p_customer_name,
    p_customer_phone,
    p_customer_address,
    p_total_price,
    p_discount_amount,
    v_coupon_uuid,
    p_notes,
    'pending'
  )
  RETURNING id INTO v_order_id;

  -- 3. Loop through items and process each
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

  -- 4. Update coupon usage if applicable
  IF v_coupon_uuid IS NOT NULL THEN
    UPDATE coupons
    SET used_count = used_count + 1
    WHERE id = v_coupon_uuid;
  END IF;

  -- Return the created order details (main order record)
  RETURN (
    SELECT row_to_json(orders)
    FROM orders
    WHERE id = v_order_id
  );
END;
$$;

-- Force PostgREST to reload its schema cache
NOTIFY pgrst, 'reload schema';
