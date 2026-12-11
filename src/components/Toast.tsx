import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

type Kind = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  kind: Kind;
  text: string;
}

interface ToastApi {
  success: (text: string) => void;
  error: (text: string) => void;
  info: (text: string) => void;
}

const Ctx = createContext<ToastApi>({ success: () => {}, error: () => {}, info: () => {} });

export const useToast = () => useContext(Ctx);

const STYLE: Record<Kind, { icon: string; ring: string }> = {
  success: { icon: '✓', ring: 'border-emerald-400/70 text-emerald-300' },
  error: { icon: '!', ring: 'border-red-400/70 text-red-300' },
  info: { icon: 'i', ring: 'border-gold text-gold' },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (kind: Kind, text: string) => {
      const id = nextId.current++;
      setItems((list) => [...list.slice(-3), { id, kind, text }]);
      timers.current.set(id, setTimeout(() => dismiss(id), kind === 'error' ? 7000 : 4500));
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach(clearTimeout);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({ success: (t) => push('success', t), error: (t) => push('error', t), info: (t) => push('info', t) }),
    [push],
  );

  return (
    <Ctx.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-3 bottom-24 z-[120] flex flex-col items-center gap-3 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-20 sm:items-end"
        aria-live="polite"
        aria-atomic="false"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-fg shadow-2xl"
          >
            <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${STYLE[t.kind].ring}`} aria-hidden="true">
              {STYLE[t.kind].icon}
            </span>
            <p className="min-w-0 flex-1 break-words">{t.text}</p>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification" className="shrink-0 text-muted hover:text-fg">
              ×
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
