import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from './supabase';
import {
  seedAddons,
  seedGallery,
  seedInstagram,
  seedMehendi,
  seedPackages,
} from './seed';
import type {
  Addon,
  BlockedDate,
  Booking,
  Enquiry,
  GalleryItem,
  InstagramPost,
  MehendiDesign,
  NewBooking,
  NewEnquiry,
  Pkg,
} from './types';

async function read<T>(table: string, fallback: T[], order?: string): Promise<T[]> {
  if (!isSupabaseConfigured) return fallback;
  let q = supabase.from(table).select('*');
  if (order) q = q.order(order, { ascending: order !== 'created_at' ? true : false });
  const { data, error } = await q;
  if (error) {
    console.warn(`[supabase] ${table}:`, error.message);
    return fallback;
  }
  return data as T[];
}

export const getPackages = async () =>
  (await read<Pkg>('packages', seedPackages, 'sort_order')).filter((p) => p.is_active);
export const getAddons = () => read<Addon>('addons', seedAddons, 'sort_order');
export const getGallery = () => read<GalleryItem>('gallery', seedGallery, 'created_at');
export const getMehendi = () => read<MehendiDesign>('mehendi_designs', seedMehendi, 'created_at');
export const getInstagram = () => read<InstagramPost>('instagram_posts', seedInstagram, 'created_at');

export async function getUnavailableDates(): Promise<string[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.rpc('unavailable_dates');
  if (error) {
    console.warn('[supabase] unavailable_dates:', error.message);
    return [];
  }
  return (data as string[]) ?? [];
}

export async function submitBooking(b: NewBooking): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('bookings').insert({ ...b, status: 'pending' });
  if (error) throw new Error(error.message);
}

export async function submitEnquiry(e: NewEnquiry): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('enquiries').insert({ ...e, status: 'new' });
  if (error) throw new Error(error.message);
}

/** Small data-loading hook. */
export function useData<T>(loader: () => Promise<T>, initial: T, deps: unknown[] = []) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    loader()
      .then((d) => alive && setData(d))
      .catch((e) => console.warn(e))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);
  return { data, loading, reload: () => setVersion((v) => v + 1) };
}

// ---------- Admin ----------
export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
}

export const signOut = () => supabase.auth.signOut();

export async function checkIsAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc('is_admin');
  return !error && data === true;
}

export async function adminList<T>(table: string, orderBy = 'created_at', ascending = false): Promise<T[]> {
  const { data, error } = await supabase.from(table).select('*').order(orderBy, { ascending });
  if (error) throw new Error(error.message);
  return data as T[];
}

export async function adminSave(table: string, row: Record<string, unknown>) {
  const { id, ...rest } = row;
  const res = id
    ? await supabase.from(table).update(rest).eq('id', id as string)
    : await supabase.from(table).insert(rest);
  if (res.error) throw new Error(res.error.message);
}

export async function adminDelete(table: string, id: string) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminUpdate(table: string, id: string, patch: Record<string, unknown>) {
  const { error } = await supabase.from(table).update(patch).eq('id', id);
  if (error) throw new Error(error.message);
}

export const MAX_ORIGINAL_MB = 5;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Resizes to max 1600px and re-encodes as WebP so uploads stay small (free Supabase plan has 1 GB of storage). */
async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.85, 0.75, 0.65, 0.5]) {
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', quality));
    if (blob && blob.size <= MAX_UPLOAD_BYTES) {
      return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
    }
  }
  throw new Error(`This image is too complex to compress under ${MAX_UPLOAD_BYTES / 1048576} MB. Please use a smaller photo.`);
}

export async function uploadImage(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error('Please choose a JPG, PNG or WebP image.');
  if (file.size > MAX_ORIGINAL_MB * 1024 * 1024) throw new Error(`Photo is too large. Maximum size is ${MAX_ORIGINAL_MB} MB.`);
  const upload = await compressImage(file);
  const path = `${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from('media')
    .upload(path, upload, { cacheControl: '31536000', contentType: 'image/webp' });
  if (error) throw new Error(error.message);
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

const MEDIA_MARKER = '/storage/v1/object/public/media/';

/** Deletes a file from the media bucket. External URLs (not in our bucket) are ignored. */
export async function deleteStoredImage(url?: string | null): Promise<void> {
  if (!url || !url.includes(MEDIA_MARKER)) return;
  const path = decodeURIComponent(url.split(MEDIA_MARKER)[1].split('?')[0]);
  const { error } = await supabase.storage.from('media').remove([path]);
  if (error) console.warn('[supabase] could not delete image:', error.message);
}

export type SiteImages = Partial<Record<'hero' | 'about', string | null>>;

export async function getSiteImages(): Promise<SiteImages> {
  if (!isSupabaseConfigured) return {};
  const { data, error } = await supabase.from('site_images').select('key,image_url');
  if (error) {
    console.warn('[supabase] site_images:', error.message);
    return {};
  }
  return Object.fromEntries((data ?? []).map((r) => [r.key, r.image_url]));
}

export async function setSiteImage(key: string, image_url: string | null) {
  const { error } = await supabase.from('site_images').upsert({ key, image_url });
  if (error) throw new Error(error.message);
}

export type { Booking, Enquiry, BlockedDate };
