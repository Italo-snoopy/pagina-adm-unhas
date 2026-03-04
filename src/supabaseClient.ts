import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

console.log("✅ SUPABASE URL:", supabaseUrl);
console.log("✅ SUPABASE KEY começa com:", supabaseKey?.slice(0, 14));

export const supabase = createClient(supabaseUrl, supabaseKey);