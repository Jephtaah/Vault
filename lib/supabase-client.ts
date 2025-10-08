'use client';

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { useMemo } from 'react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export function useSupabaseClient(): SupabaseClient {
  return useMemo(() => {
    return createClient(supabaseUrl, supabaseKey);
  }, []);
}
