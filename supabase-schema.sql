-- Shopping List App Database Schema for Supabase
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/unhjdoerdtcbaeorujyw/sql

-- Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  user_id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- Shopping lists table
CREATE TABLE shopping_lists (
  list_id BIGSERIAL PRIMARY KEY,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  total_price DECIMAL(10,2) NULL,
  notes TEXT NULL,
  closed_by_user_id BIGINT NULL REFERENCES users(user_id),
  closed_at TIMESTAMP WITH TIME ZONE NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_shopping_lists_status ON shopping_lists(status);
CREATE INDEX idx_shopping_lists_closed_at ON shopping_lists(closed_at);

-- Shopping items table
CREATE TABLE shopping_items (
  item_id BIGSERIAL PRIMARY KEY,
  list_id BIGINT NOT NULL REFERENCES shopping_lists(list_id) ON DELETE CASCADE,
  item_name VARCHAR(255) NOT NULL,
  is_checked BOOLEAN DEFAULT FALSE,
  added_by_user_id BIGINT NOT NULL REFERENCES users(user_id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_shopping_items_list_id ON shopping_items(list_id);

-- Favorites table
CREATE TABLE favorites (
  favorite_id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  item_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, item_name)
);

CREATE INDEX idx_favorites_user_id ON favorites(user_id);

-- Budget settings table (single row for household)
CREATE TABLE budget_settings (
  budget_id BIGSERIAL PRIMARY KEY,
  amount DECIMAL(10,2) NOT NULL,
  period VARCHAR(20) DEFAULT 'monthly' CHECK (period IN ('weekly', 'monthly')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS) - but keep it open for household use
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_settings ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anon users (household trust model)
CREATE POLICY "Allow all for users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all for shopping_lists" ON shopping_lists FOR ALL USING (true);
CREATE POLICY "Allow all for shopping_items" ON shopping_items FOR ALL USING (true);
CREATE POLICY "Allow all for favorites" ON favorites FOR ALL USING (true);
CREATE POLICY "Allow all for budget_settings" ON budget_settings FOR ALL USING (true);

-- Create initial active shopping list
INSERT INTO shopping_lists (status) VALUES ('active');

-- Create default budget setting (1000 ILS per month)
INSERT INTO budget_settings (amount, period) VALUES (1000.00, 'monthly');

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_budget_settings_updated_at BEFORE UPDATE ON budget_settings
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
