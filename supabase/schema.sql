-- Watch Admin Dashboard - Supabase Schema
-- Run this in Supabase SQL Editor to create the required tables

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand TEXT NOT NULL,
  model_name TEXT NOT NULL,
  copy_type TEXT,
  price DECIMAL(10,2) NOT NULL,
  discount_price DECIMAL(10,2),
  stock INTEGER DEFAULT 0,
  movement_type TEXT,
  case_size TEXT,
  strap_type TEXT,
  warranty TEXT,
  description TEXT,
  images TEXT[], -- Array of image URLs
  primary_image_index INTEGER DEFAULT 0,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  delivery_city TEXT,
  order_notes TEXT,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  quantity INTEGER DEFAULT 1,
  total_amount DECIMAL(10,2),
  order_status TEXT DEFAULT 'Order Placed',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin users table  
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone_number);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

-- Trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Policies (allow all for now - customize based on your auth setup)
-- For development, these policies allow all operations
-- In production, restrict based on authenticated user roles

CREATE POLICY "Allow all operations on products" ON products
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on orders" ON orders
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on admin_users" ON admin_users
  FOR ALL USING (true) WITH CHECK (true);

-- Sample data (optional - uncomment to insert test data)
/*
INSERT INTO products (brand, model_name, copy_type, price, discount_price, stock, movement_type, case_size, strap_type, warranty, description, images, is_available)
VALUES 
  ('Rolex', 'Submariner', 'Super Clone', 15999, 12999, 10, 'Automatic', '40mm', 'Steel', '1 year', 'Classic diving watch with date display', ARRAY['https://example.com/image1.jpg'], true),
  ('Omega', 'Speedmaster', 'First Copy', 12999, NULL, 5, 'Automatic', '42mm', 'Steel', '6 months', 'Iconic chronograph worn on the moon', ARRAY['https://example.com/image2.jpg'], true),
  ('Patek Philippe', 'Nautilus', 'AAA', 18999, 15999, 3, 'Automatic', '40mm', 'Steel', '1 year', 'Sporty elegant design', ARRAY['https://example.com/image3.jpg'], true);

INSERT INTO orders (customer_name, phone_number, delivery_city, product_id, quantity, total_amount, order_status)
VALUES 
  ('Rahul Sharma', '9876543210', 'Mumbai', (SELECT id FROM products LIMIT 1), 1, 12999, 'Order Placed'),
  ('Priya Patel', '9123456789', 'Delhi', (SELECT id FROM products LIMIT 1), 2, 25998, 'Confirmed');
*/
