import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('إعدادات Supabase غير مكتملة. تحقق من VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}
