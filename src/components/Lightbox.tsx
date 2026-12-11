import { useEffect } from 'react';
import { Img } from './ui';

export interface LightboxItem {
  image_url: string | null;
  title: string;
}

export function Lightbox({ items, index, onClose, onChange }: { items: LightboxItem[]; index: number | null; onClose: () => void; onChange: (i: number) => void }) {
  const open = index !== null;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange((index! + 1) % items.length);
      if (e.key === 'ArrowLeft') onChange((index! - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, index, items.length, onClose, onChange]);

  if (!open) return null;
  const item = items[index!];
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <button aria-label="Close" onClick={onClose} className="absolute right-5 top-5 text-3xl text-white/80 hover:text-white">×</button>
      <button aria-label="Previous" onClick={(e) => { e.stopPropagation(); onChange((index! - 1 + items.length) % items.length); }} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/30 px-4 py-2 text-2xl text-white/80 hover:text-white">‹</button>
      <button aria-label="Next" onClick={(e) => { e.stopPropagation(); onChange((index! + 1) % items.length); }} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/30 px-4 py-2 text-2xl text-white/80 hover:text-white">›</button>
      <figure className="flex max-h-[90vh] w-full max-w-3xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
        {item.image_url ? (
          <img src={item.image_url} alt={item.title} className="max-h-[78vh] w-auto max-w-full rounded-2xl object-contain" />
        ) : (
          <div className="aspect-[4/5] max-h-[78vh] w-full max-w-md overflow-hidden rounded-2xl">
            <Img src={null} alt={item.title} label={item.title} />
          </div>
        )}
        <figcaption className="mt-3 text-center font-display text-xl text-white/90">{item.title}</figcaption>
      </figure>
    </div>
  );
}
