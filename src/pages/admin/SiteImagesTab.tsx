import { useEffect, useState } from 'react';
import { Img } from '../../components/ui';
import { useToast } from '../../components/Toast';
import { deleteStoredImage, getSiteImages, setSiteImage, uploadImage, type SiteImages } from '../../lib/api';

const SLOTS: { key: keyof SiteImages; label: string; hint: string }[] = [
  { key: 'hero', label: 'Home page hero photo', hint: 'Large portrait photo next to the main headline (4:5 ratio works best).' },
  { key: 'about', label: 'About / Ranjani photo', hint: 'Portrait of the artist in the "Hello, beautiful" section (4:5 ratio).' },
];

export function SiteImagesTab() {
  const [images, setImages] = useState<SiteImages>({});
  const [busy, setBusy] = useState<string | null>(null);
  const toast = useToast();

  const load = () => getSiteImages().then(setImages);
  useEffect(() => { load(); }, []);

  async function replace(key: keyof SiteImages, file?: File) {
    if (!file) return;
    setBusy(key);
    let url: string | null = null;
    try {
      url = await uploadImage(file);
      const old = images[key];
      await setSiteImage(key, url);
      await deleteStoredImage(old);
      await load();
      toast.success(old ? 'Photo replaced. The old photo was deleted from storage.' : 'Photo added.');
    } catch (e) {
      if (url) await deleteStoredImage(url);
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(null);
    }
  }

  async function remove(key: keyof SiteImages) {
    if (!confirm('Remove this photo? It will be deleted from storage and the placeholder will return.')) return;
    setBusy(key);
    try {
      const old = images[key];
      await setSiteImage(key, null);
      await deleteStoredImage(old);
      await load();
      toast.success('Photo removed and deleted from storage.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Remove failed');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <h2 className="mb-6 border-b border-line pb-4 text-3xl sm:text-4xl">Site photos</h2>
      <p className="mb-6 text-sm text-muted">Uploading a new photo automatically deletes the old one from storage.</p>
      <div className="grid gap-6 md:grid-cols-2">
        {SLOTS.map((s) => (
          <div key={s.key} className="admin-item p-6">
            <h3 className="text-3xl">{s.label}</h3>
            <p className="mb-4 text-xs text-muted">{s.hint}</p>
            <div className="mb-4 aspect-[4/5] max-w-[220px] overflow-hidden rounded-2xl border border-line">
              <Img src={images[s.key]} alt={s.label} label="Placeholder" />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className={`btn btn-gold !px-5 !py-2.5 ${busy === s.key ? 'opacity-60' : 'cursor-pointer'}`}>
                {busy === s.key ? 'Working…' : images[s.key] ? 'Replace photo' : 'Upload photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy !== null} onChange={(e) => { replace(s.key, e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              {images[s.key] && <button className="text-sm text-red-400 hover:underline" disabled={busy !== null} onClick={() => remove(s.key)}>Remove</button>}
            </div>
            <p className="mt-3 text-xs text-muted">JPG, PNG or WebP, up to 5 MB. Resized and compressed automatically.</p>
          </div>
        ))}
      </div>
    </div>
  );
}
