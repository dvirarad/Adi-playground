import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://unhjdoerdtcbaeorujyw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVuaGpkb2VyZHRjYmFlb3J1anl3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1MzU0MTEsImV4cCI6MjA3OTExMTQxMX0.GacZSiRYxw1NEig9fgRicb1nYiM1oOP0s5qRWVbUcnM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types (will be updated as we build)
export interface User {
  user_id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface ShoppingList {
  list_id: number;
  status: 'active' | 'completed';
  total_price: number | null;
  notes: string | null;
  closed_by_user_id: number | null;
  closed_at: string | null;
  created_at: string;
}

export interface ShoppingItem {
  item_id: number;
  list_id: number;
  item_name: string;
  is_checked: boolean;
  added_by_user_id: number;
  created_at: string;
}

export interface Favorite {
  favorite_id: number;
  user_id: number;
  item_name: string;
  created_at: string;
}

export interface BudgetSetting {
  budget_id: number;
  amount: number;
  period: 'weekly' | 'monthly';
  created_at: string;
  updated_at: string;
}
