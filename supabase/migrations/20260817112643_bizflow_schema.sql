/*
# BizFlow Core Schema (V1)

## Overview
Creates the core data model for BizFlow, a modular business management platform.
Each authenticated user owns a single business profile. All business data
(customers, products, sales, sale_items) is scoped to that business and
protected by Row Level Security so users can only access their own business's data.

## New Tables

1. `profiles`
   - id (uuid, PK, references auth.users)
   - full_name (text)
   - avatar_url (text)
   - created_at, updated_at (timestamps)

2. `businesses`
   - id (uuid, PK)
   - owner_id (uuid, references auth.users, defaults to auth.uid())
   - name (text, not null)
   - type (text) — Retail / Services / Restaurant / Salon / Other
   - currency (text, default 'USD')
   - country (text)
   - logo_url (text)
   - onboarded (boolean, default false)
   - created_at, updated_at (timestamps)

3. `customers`
   - id (uuid, PK)
   - business_id (uuid, FK -> businesses)
   - name (text, not null)
   - email (text)
   - phone (text)
   - status (text, default 'active') — active / new / inactive
   - total_spent (numeric, default 0)
   - total_purchases (integer, default 0)
   - last_purchase_at (timestamptz)
   - notes (text)
   - created_at, updated_at (timestamps)

4. `products`
   - id (uuid, PK)
   - business_id (uuid, FK -> businesses)
   - name (text, not null)
   - description (text)
   - category (text)
   - price (numeric, not null)
   - cost_price (numeric, default 0)
   - sku (text)
   - image_url (text)
   - stock (integer, default 0)
   - total_sales (integer, default 0)
   - created_at, updated_at (timestamps)

5. `sales`
   - id (uuid, PK)
   - business_id (uuid, FK -> businesses)
   - customer_id (uuid, FK -> customers, nullable for walk-in)
   - reference (text) — human-friendly sale ID like SAL-0001
   - subtotal (numeric, not null)
   - discount (numeric, default 0)
   - total (numeric, not null)
   - payment_method (text) — cash / mobile_money / card / other
   - status (text, default 'completed') — completed / pending / refunded
   - sale_date (timestamptz, default now())
   - created_at, updated_at (timestamps)

6. `sale_items`
   - id (uuid, PK)
   - sale_id (uuid, FK -> sales ON DELETE CASCADE)
   - product_id (uuid, FK -> products)
   - product_name (text) — snapshot at time of sale
   - quantity (integer, not null)
   - unit_price (numeric, not null)
   - subtotal (numeric, not null)
   - created_at (timestamp)

## Security (RLS)
All tables have RLS enabled. Policies are scoped to `authenticated` users
and check ownership through the business's `owner_id` (directly for profiles
and businesses, via business_id for child tables).

## Notes
- Owner columns default to `auth.uid()` so frontend inserts omitting owner_id succeed.
- `sale_items` cascades on sale deletion to keep data consistent.
- Indexes added on business_id and customer_id for query performance.
*/

-- profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- businesses
CREATE TABLE IF NOT EXISTS businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text DEFAULT 'Retail',
  currency text DEFAULT 'USD',
  country text,
  logo_url text,
  onboarded boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_business" ON businesses;
CREATE POLICY "select_own_business" ON businesses FOR SELECT TO authenticated USING (auth.uid() = owner_id);
DROP POLICY IF EXISTS "insert_own_business" ON businesses;
CREATE POLICY "insert_own_business" ON businesses FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
DROP POLICY IF EXISTS "update_own_business" ON businesses;
CREATE POLICY "update_own_business" ON businesses FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
DROP POLICY IF EXISTS "delete_own_business" ON businesses;
CREATE POLICY "delete_own_business" ON businesses FOR DELETE TO authenticated USING (auth.uid() = owner_id);

-- customers
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  phone text,
  status text DEFAULT 'new',
  total_spent numeric DEFAULT 0,
  total_purchases integer DEFAULT 0,
  last_purchase_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_customers" ON customers;
CREATE POLICY "select_own_customers" ON customers FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = customers.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "insert_own_customers" ON customers;
CREATE POLICY "insert_own_customers" ON customers FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM businesses b WHERE b.id = customers.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "update_own_customers" ON customers;
CREATE POLICY "update_own_customers" ON customers FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = customers.business_id AND b.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM businesses b WHERE b.id = customers.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "delete_own_customers" ON customers;
CREATE POLICY "delete_own_customers" ON customers FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = customers.business_id AND b.owner_id = auth.uid()));

-- products
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  category text,
  price numeric NOT NULL DEFAULT 0,
  cost_price numeric DEFAULT 0,
  sku text,
  image_url text,
  stock integer DEFAULT 0,
  total_sales integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_products" ON products;
CREATE POLICY "select_own_products" ON products FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = products.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "insert_own_products" ON products;
CREATE POLICY "insert_own_products" ON products FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM businesses b WHERE b.id = products.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "update_own_products" ON products;
CREATE POLICY "update_own_products" ON products FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = products.business_id AND b.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM businesses b WHERE b.id = products.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "delete_own_products" ON products;
CREATE POLICY "delete_own_products" ON products FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = products.business_id AND b.owner_id = auth.uid()));

-- sales
CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  reference text,
  subtotal numeric NOT NULL DEFAULT 0,
  discount numeric DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  payment_method text DEFAULT 'cash',
  status text DEFAULT 'completed',
  sale_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_sales" ON sales;
CREATE POLICY "select_own_sales" ON sales FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = sales.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "insert_own_sales" ON sales;
CREATE POLICY "insert_own_sales" ON sales FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM businesses b WHERE b.id = sales.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "update_own_sales" ON sales;
CREATE POLICY "update_own_sales" ON sales FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = sales.business_id AND b.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM businesses b WHERE b.id = sales.business_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "delete_own_sales" ON sales;
CREATE POLICY "delete_own_sales" ON sales FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM businesses b WHERE b.id = sales.business_id AND b.owner_id = auth.uid()));

-- sale_items
CREATE TABLE IF NOT EXISTS sale_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity integer NOT NULL,
  unit_price numeric NOT NULL,
  subtotal numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_sale_items" ON sale_items;
CREATE POLICY "select_own_sale_items" ON sale_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM sales s JOIN businesses b ON b.id = s.business_id WHERE s.id = sale_items.sale_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "insert_own_sale_items" ON sale_items;
CREATE POLICY "insert_own_sale_items" ON sale_items FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM sales s JOIN businesses b ON b.id = s.business_id WHERE s.id = sale_items.sale_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "update_own_sale_items" ON sale_items;
CREATE POLICY "update_own_sale_items" ON sale_items FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM sales s JOIN businesses b ON b.id = s.business_id WHERE s.id = sale_items.sale_id AND b.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM sales s JOIN businesses b ON b.id = s.business_id WHERE s.id = sale_items.sale_id AND b.owner_id = auth.uid()));
DROP POLICY IF EXISTS "delete_own_sale_items" ON sale_items;
CREATE POLICY "delete_own_sale_items" ON sale_items FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM sales s JOIN businesses b ON b.id = s.business_id WHERE s.id = sale_items.sale_id AND b.owner_id = auth.uid()));

-- Indexes
CREATE INDEX IF NOT EXISTS idx_customers_business_id ON customers(business_id);
CREATE INDEX IF NOT EXISTS idx_products_business_id ON products(business_id);
CREATE INDEX IF NOT EXISTS idx_sales_business_id ON sales(business_id);
CREATE INDEX IF NOT EXISTS idx_sales_customer_id ON sales(customer_id);
CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_businesses_owner_id ON businesses(owner_id);

-- updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated ON profiles;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_businesses_updated ON businesses;
CREATE TRIGGER trg_businesses_updated BEFORE UPDATE ON businesses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_customers_updated ON customers;
CREATE TRIGGER trg_customers_updated BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_products_updated ON products;
CREATE TRIGGER trg_products_updated BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_sales_updated ON sales;
CREATE TRIGGER trg_sales_updated BEFORE UPDATE ON sales FOR EACH ROW EXECUTE FUNCTION update_updated_at();
