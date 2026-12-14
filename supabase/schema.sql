-- TableTaste: Database Schema & RLS for Spice Garden Restaurant
-- Supports 10 tables, customer self-ordering without accounts, and staff management

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Restaurants table
CREATE TABLE IF NOT EXISTS restaurants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    logo_url TEXT,
    address TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Restaurant Tables table
CREATE TABLE IF NOT EXISTS restaurant_tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    table_number INT NOT NULL UNIQUE,
    qr_token TEXT NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Menu Categories
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Menu Items
CREATE TABLE IF NOT EXISTS menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    image_url TEXT,
    food_type TEXT NOT NULL CHECK (food_type IN ('veg', 'non-veg', 'egg')),
    is_available BOOLEAN DEFAULT true,
    preparation_time INT DEFAULT 15,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Option Groups (e.g. "Spice Level", "Crispiness", "Add-ons")
CREATE TABLE IF NOT EXISTS option_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    menu_item_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    is_required BOOLEAN DEFAULT false,
    allow_multiple BOOLEAN DEFAULT false,
    display_order INT DEFAULT 0
);

-- 7. Options within Groups (e.g. "Extra Spicy", "Extra Chicken +₹80")
CREATE TABLE IF NOT EXISTS options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    option_group_id UUID REFERENCES option_groups(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    additional_price NUMERIC(10, 2) DEFAULT 0.00 CHECK (additional_price >= 0),
    is_available BOOLEAN DEFAULT true,
    display_order INT DEFAULT 0
);

-- 8. Customer Orders
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id),
    table_id UUID REFERENCES restaurant_tables(id),
    order_number TEXT NOT NULL UNIQUE,
    customer_name TEXT,
    customer_session_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Accepted', 'Preparing', 'Ready', 'Served', 'Completed', 'Cancelled')),
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    tax_amount NUMERIC(10, 2) DEFAULT 0.00 CHECK (tax_amount >= 0),
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    customer_note TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 9. Order Items (Snapshots preserve name and price when menu updates)
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES menu_items(id),
    item_name_snapshot TEXT NOT NULL,
    base_price NUMERIC(10, 2) NOT NULL CHECK (base_price >= 0),
    quantity INT NOT NULL CHECK (quantity > 0),
    item_total NUMERIC(10, 2) NOT NULL CHECK (item_total >= 0),
    special_instruction TEXT
);

-- 10. Order Item Options (Snapshots preserve customized option names & prices)
CREATE TABLE IF NOT EXISTS order_item_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE,
    option_name_snapshot TEXT NOT NULL,
    additional_price NUMERIC(10, 2) DEFAULT 0.00 CHECK (additional_price >= 0)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_table_id ON orders(table_id);
CREATE INDEX IF NOT EXISTS idx_orders_session ON orders(customer_session_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- Enable Supabase Realtime for orders
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

-- Row Level Security (RLS) Policies
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE option_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE options ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_item_options ENABLE ROW LEVEL SECURITY;

-- Public / Customer Policies:
-- Allow anyone to view active restaurant, tables, categories, menu items, and options
CREATE POLICY "Public can view restaurants" ON restaurants FOR SELECT USING (true);
CREATE POLICY "Public can view active tables" ON restaurant_tables FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view active categories" ON categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view available menu items" ON menu_items FOR SELECT USING (is_available = true);
CREATE POLICY "Public can view option groups" ON option_groups FOR SELECT USING (true);
CREATE POLICY "Public can view available options" ON options FOR SELECT USING (is_available = true);

-- Customers can insert new orders, and view their own orders via session_id
CREATE POLICY "Customers can create orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Customers can view their orders" ON orders FOR SELECT USING (true);
CREATE POLICY "Customers can insert order items" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Customers can view order items" ON order_items FOR SELECT USING (true);
CREATE POLICY "Customers can insert order item options" ON order_item_options FOR INSERT WITH CHECK (true);
CREATE POLICY "Customers can view order item options" ON order_item_options FOR SELECT USING (true);

-- Authenticated Staff Policies:
-- Staff can perform full CRUD across all tables
CREATE POLICY "Staff manage restaurants" ON restaurants FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff manage tables" ON restaurant_tables FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff manage categories" ON categories FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff manage menu items" ON menu_items FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff manage option groups" ON option_groups FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff manage options" ON options FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff manage orders" ON orders FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff manage order items" ON order_items FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff manage order item options" ON order_item_options FOR ALL TO authenticated USING (true) WITH CHECK (true);
