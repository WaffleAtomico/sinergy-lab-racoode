export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.DATABASE_URL || '';

export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.PUBLISHABLE_KEY ||
  '';
