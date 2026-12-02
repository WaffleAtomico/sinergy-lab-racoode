import { createClient } from '@supabase/supabase-js';
import { supabaseKey, supabaseUrl } from './supabase/env';

if (!supabaseUrl) {
  console.warn('Supabase URL is missing from environment variables');
}
if (!supabaseKey) {
  console.warn('Supabase publishable key is missing from environment variables');
}

export const db = createClient(supabaseUrl, supabaseKey);
