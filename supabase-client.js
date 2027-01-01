import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.102.0/+esm";

const SUPABASE_URL = "https://iohdbruynxfvgchhhiht.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Yzg7imxSIYcCTC8SQlGZqg_AsCQ0IJb";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: "pkce"
  },
  global: {
    headers: {
      "X-Client-Info": "roxysmp-web-auth/1.0.0"
    }
  }
});
