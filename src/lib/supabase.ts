import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

/** Accepts the project URL, a URL with extra paths (e.g. /rest/v1/) or the dashboard address, and returns https://<ref>.supabase.co. */
function normaliseUrl(value?: string): string | undefined {
  if (!value || value.includes('YOUR-PROJECT-REF')) return undefined;
  const dashboard = value.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i);
  if (dashboard) return `https://${dashboard[1]}.supabase.co`;
  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

const url = normaliseUrl(rawUrl);

export const isSupabaseConfigured = Boolean(url && key);

export const supabase = createClient(
  isSupabaseConfigured ? url! : 'http://localhost:54321',
  isSupabaseConfigured ? key! : 'not-configured',
);
