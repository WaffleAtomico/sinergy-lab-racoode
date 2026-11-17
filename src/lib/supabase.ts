import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.DATABASE_URL;
const supabaseAnonKey = process.env.PUBLISHABLE_KEY;

if (!supabaseUrl) {
  console.warn('Supabase URL is missing from environment variables');
}
if (!supabaseAnonKey) {
  console.warn('Supabase Anon Key is missing from environment variables');
}

export const db = createClient(supabaseUrl || '', supabaseAnonKey || '');
