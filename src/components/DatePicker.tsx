import { useMemo, useState } from 'react';

const pad = (n: number) => String(n).padStart(2, '0');
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const prettyDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

export function DatePicker({ value, onChange, unavailable }: { value: string; onChange: (iso: string) => void; unavailable: string[] }) {
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const blocked = useMemo(() => new Set(unavailable), [unavailable]);

  const first = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const atMin = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();

  return (
    <div className="rounded-2xl border border-line bg-surface2 p-4">
      <div className="mb-3 flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={atMin} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="h-8 w-8 rounded-full border border-line text-gold disabled:opacity-30">‹</button>
        <p className="font-display text-xl">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
        <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="h-8 w-8 rounded-full border border-line text-gold">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] uppercase tracking-widest text-muted">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <span key={i} />;
          const date = new Date(month.getFullYear(), month.getMonth(), d);
          const iso = toISO(date);
          const isBlocked = blocked.has(iso);
          const disabled = date < today || isBlocked;
          const selected = iso === value;
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onChange(iso)}
              title={isBlocked ? 'Fully booked' : undefined}
              aria-pressed={selected}
              className={`aspect-square rounded-full text-sm transition ${
                selected ? 'bg-gold font-medium text-ongold' : disabled ? 'cursor-not-allowed text-muted/40' : 'hover:bg-gold/20'
              } ${isBlocked ? 'line-through' : ''}`}
            >
              {d}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">Struck-through dates are already booked.</p>
    </div>
  );
}
