import { useEffect, useRef, useState, type FormEvent } from 'react';
import { adminDelete, adminList, adminSave, deleteStoredImage, uploadImage } from '../../lib/api';
import { Img } from '../../components/ui';
import { useToast } from '../../components/Toast';

export interface Field {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'image' | 'checkbox' | 'lines' | 'date';
  options?: string[];
  required?: boolean;
  default?: unknown;
}

export interface CrudConfig {
  table: string;
  title: string;
  orderBy?: string;
  ascending?: boolean;
  fields: Field[];
  summary: (row: Record<string, any>) => string;
  sub?: (row: Record<string, any>) => string;
}

type Row = Record<string, any>;

const blank = (fields: Field[]): Row =>
  Object.fromEntries(
    fields.map((f) => [f.key, f.default ?? (f.type === 'checkbox' ? false : f.type === 'lines' ? [] : f.type === 'select' ? f.options?.[0] ?? '' : '')]),
  );

export function CrudTab({ config }: { config: CrudConfig }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  // Files uploaded during the current edit session; removed again if not saved.
  const uploaded = useRef<string[]>([]);
  const imageKeys = config.fields.filter((f) => f.type === 'image').map((f) => f.key);
  const formRef = useRef<HTMLFormElement>(null);

  // Opening the editor (Edit or + Add) brings the form into view, so nobody has to scroll up on a phone.
  const editKey = editing ? String(editing.id ?? 'new') : null;
  useEffect(() => {
    if (editKey) formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [editKey]);

  // After saving or cancelling, return to the row that was being edited.
  function scrollToRow(id?: string) {
    if (!id) return;
    setTimeout(() => document.getElementById(`row-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
  }

  async function discardUploads(keep: string[] = []) {
    const trash = uploaded.current.filter((u) => !keep.includes(u));
    uploaded.current = [];
    await Promise.all(trash.map(deleteStoredImage));
  }

  async function closeEditor() {
    const hadUploads = uploaded.current.length > 0;
    const id = editing?.id as string | undefined;
    await discardUploads();
    setEditing(null);
    scrollToRow(id);
    if (hadUploads) toast.info('Cancelled. The photo you just added was discarded.');
  }

  const load = () =>
    adminList<Row>(config.table, config.orderBy, config.ascending)
      .then(setRows)
      .catch((e) => setError(e.message));

  useEffect(() => {
    setEditing(null);
    setError('');
    load();
    return () => {
      discardUploads();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.table]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError('');
    try {
      const row: Row = {};
      for (const f of config.fields) {
        const v = editing[f.key];
        row[f.key] =
          f.type === 'number' ? (v === '' || v == null ? null : Number(v))
          : f.type === 'image' ? v || null
          : f.type === 'lines' ? ((v ?? []) as string[]).map((s) => s.trim()).filter(Boolean)
          : v;
      }
      if (editing.id) row.id = editing.id;
      const previous = editing.id ? rows.find((r) => r.id === editing.id) : undefined;
      await adminSave(config.table, row);
      // Saved: remove replaced originals and any uploads that were swapped out before saving.
      const finalUrls = imageKeys.map((k) => row[k] as string | null);
      await discardUploads(finalUrls.filter(Boolean) as string[]);
      let removedOld = false;
      for (const k of imageKeys) {
        if (previous?.[k] && previous[k] !== row[k]) {
          await deleteStoredImage(previous[k]);
          removedOld = true;
        }
      }
      const added = imageKeys.some((k) => row[k] && row[k] !== previous?.[k]);
      const photoNote = added && removedOld ? ' Photo replaced and the old one deleted.' : added ? ' Photo added.' : removedOld ? ' Photo removed and deleted from storage.' : '';
      toast.success(`${editing.id ? 'Changes saved.' : 'Added.'}${photoNote}`);
      const savedId = editing.id as string | undefined;
      setEditing(null);
      await load();
      scrollToRow(savedId);
    } catch (x) {
      toast.error(x instanceof Error ? x.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string) {
    if (!confirm('Delete this item? Its photo will also be removed from storage.')) return;
    try {
      const row = rows.find((r) => r.id === id);
      await adminDelete(config.table, id);
      const hadPhoto = !!row && imageKeys.some((k) => row[k]);
      if (row) await Promise.all(imageKeys.map((k) => deleteStoredImage(row[k])));
      toast.success(hadPhoto ? 'Deleted. Its photo was also removed from storage.' : 'Deleted.');
      await load();
    } catch (x) {
      toast.error(x instanceof Error ? x.message : 'Delete failed');
    }
  }

  async function onFile(key: string, file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadImage(file);
      uploaded.current.push(url);
      setEditing((r) => (r ? { ...r, [key]: url } : r));
      toast.success('Photo added. Click Save to publish it.');
    } catch (x) {
      toast.error(x instanceof Error ? x.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <h2 className="text-3xl sm:text-4xl">{config.title}</h2>
        <button className="btn btn-gold !px-5 !py-2.5" onClick={() => setEditing(blank(config.fields))}>+ Add</button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-lg border border-red-400/40 p-3 text-sm text-red-400">{error}</p>}

      {editing && (
        <form ref={formRef} onSubmit={onSave} className="admin-item mb-8 grid scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-5 p-4 sm:grid-cols-2 sm:p-6">
          {config.fields.map((f) => (
            <div key={f.key} className={`min-w-0 ${f.type === 'textarea' || f.type === 'lines' || f.type === 'image' ? 'sm:col-span-2' : ''}`}>
              <label className="label">{f.label}{f.required && ' *'}</label>
              {f.type === 'textarea' && <textarea rows={3} required={f.required} className="field" value={editing[f.key] ?? ''} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })} />}
              {f.type === 'lines' && (
                <textarea rows={4} placeholder="One item per line" className="field" value={((editing[f.key] ?? []) as string[]).join('\n')} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value.split('\n') })} />
              )}
              {(f.type === 'text' || f.type === 'number' || f.type === 'date') && (
                <input type={f.type} required={f.required} className="field" value={editing[f.key] ?? ''} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })} />
              )}
              {f.type === 'select' && (
                <select className="field" value={editing[f.key]} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}>
                  {f.options!.map((o) => <option key={o}>{o}</option>)}
                </select>
              )}
              {f.type === 'checkbox' && (
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!editing[f.key]} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.checked })} /> Yes</label>
              )}
              {f.type === 'image' && (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded-lg border border-line"><Img src={editing[f.key]} alt="Preview" /></div>
                  <div className="min-w-0 flex-1 space-y-3">
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="block w-full max-w-full text-sm" onChange={(e) => { onFile(f.key, e.target.files?.[0]); e.target.value = ''; }} />
                    <p className="text-xs text-muted">JPG, PNG or WebP, up to 5 MB. Photos are resized and compressed automatically.</p>
                    {editing[f.key] && (
                      <button
                        type="button"
                        className="rounded-full border border-red-400/60 px-4 py-1.5 text-sm text-red-400 hover:bg-red-400 hover:text-white"
                        onClick={() => { setEditing({ ...editing, [f.key]: '' }); toast.info('Photo removed. Click Save to apply and delete it from storage.'); }}
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button className="btn btn-gold !py-2.5" disabled={busy}>{busy ? 'Working…' : 'Save'}</button>
            <button type="button" className="btn btn-ghost !py-2.5" onClick={closeEditor}>Cancel</button>
          </div>
        </form>
      )}

      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} id={`row-${r.id}`} className="admin-item flex scroll-mt-24 flex-wrap items-center gap-3 p-4">
            {'image_url' in r && <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-line"><Img src={r.image_url} alt="" /></div>}
            <div className="min-w-0 flex-1 basis-40">
              <p className="break-words sm:truncate">{config.summary(r)}</p>
              {config.sub && <p className="break-words text-xs text-muted sm:truncate">{config.sub(r)}</p>}
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <button className="flex-1 rounded-full border border-gold px-4 py-2 text-sm text-gold hover:bg-gold hover:text-ongold sm:flex-none sm:py-1.5" onClick={() => setEditing({ ...blank(config.fields), ...r })}>Edit</button>
              <button className="flex-1 rounded-full border border-red-400/60 px-4 py-2 text-sm text-red-400 hover:bg-red-400 hover:text-white sm:flex-none sm:py-1.5" onClick={() => onDelete(r.id)}>Delete</button>
            </div>
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-muted">Nothing here yet.</li>}
      </ul>
    </div>
  );
}

export const crudConfigs: Record<string, CrudConfig> = {
  packages: {
    table: 'packages', title: 'Packages & prices', orderBy: 'sort_order', ascending: true,
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['bridal', 'party', 'mehendi', 'combo'] },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'price', label: 'Price (₹, blank = on request)', type: 'number' },
      { key: 'price_note', label: 'Price note (e.g. Per look)', type: 'text' },
      { key: 'sort_order', label: 'Sort order', type: 'number', default: 0 },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'features', label: 'Highlights (chips)', type: 'lines' },
      { key: 'includes', label: 'Includes', type: 'lines' },
      { key: 'image_url', label: 'Image', type: 'image' },
      { key: 'is_active', label: 'Visible on website', type: 'checkbox', default: true },
    ],
    summary: (r) => `${r.name}  ·  ₹${r.price ?? '-'}`,
    sub: (r) => `${r.category}${r.is_active ? '' : ' · hidden'}`,
  },
  addons: {
    table: 'addons', title: 'Add-ons & trial charges', orderBy: 'sort_order', ascending: true,
    fields: [
      { key: 'grp', label: 'Group', type: 'select', options: ['additional', 'trial'] },
      { key: 'label', label: 'Label', type: 'text', required: true },
      { key: 'price_label', label: 'Price text (e.g. ₹1,000)', type: 'text', required: true },
      { key: 'sort_order', label: 'Sort order', type: 'number', default: 0 },
    ],
    summary: (r) => `${r.label}  ·  ${r.price_label}`,
    sub: (r) => r.grp,
  },
  gallery: {
    table: 'gallery', title: 'Portfolio gallery',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['bridal', 'mehendi', 'party'] },
      { key: 'image_url', label: 'Image', type: 'image' },
    ],
    summary: (r) => r.title,
    sub: (r) => r.category,
  },
  mehendi: {
    table: 'mehendi_designs', title: 'Mehendi catalogue',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'style', label: 'Style', type: 'select', options: ['bridal', 'arabic', 'simple', 'kids'] },
      { key: 'image_url', label: 'Image', type: 'image' },
    ],
    summary: (r) => r.title,
    sub: (r) => r.style,
  },
  instagram: {
    table: 'instagram_posts', title: 'Instagram posts & reels',
    fields: [
      { key: 'post_url', label: 'Post / reel URL', type: 'text', required: true },
      { key: 'caption', label: 'Caption', type: 'text' },
      { key: 'is_reel', label: 'Is a reel', type: 'checkbox' },
      { key: 'image_url', label: 'Thumbnail', type: 'image' },
    ],
    summary: (r) => r.caption || r.post_url,
    sub: (r) => (r.is_reel ? 'Reel' : 'Post'),
  },
  blocked: {
    table: 'blocked_dates', title: 'Blocked dates (unavailable)', orderBy: 'day', ascending: true,
    fields: [
      { key: 'day', label: 'Date', type: 'date', required: true },
      { key: 'reason', label: 'Reason (private)', type: 'text' },
    ],
    summary: (r) => r.day,
    sub: (r) => r.reason,
  },
};
