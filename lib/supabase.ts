// AgriScan — Supabase Client
// Single shared client instance. Import this everywhere you need Supabase.

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://afgwfzcnqqomkghwxjkb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_a-WoQsfgZ_caqh6cr3AGjQ_3iP4VE67';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

// ── Type helpers ──────────────────────────────────────────────────────────────

export interface SupabaseSession {
  user: {
    id: string;
    email: string | undefined;
    user_metadata: {
      full_name?: string;
    };
  };
}
