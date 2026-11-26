import type { Store } from './types';
import { demoStore } from './demo';
import { supabaseStore } from './supabase';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const store: Store = url && key ? supabaseStore(url, key) : demoStore;
export const isDemoMode = !(url && key);
