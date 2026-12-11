import { useRef, useState } from 'react';

const KEY = 'lastFormSubmit';
const COOLDOWN_MS = 30_000;
const MIN_FILL_MS = 2_500;

/** Client-side bot checks: hidden honeypot field, minimum fill time and a short cooldown between submissions. */
export function useSpamGuard() {
  const started = useRef(Date.now());
  const [trap, setTrap] = useState('');
  return {
    trap,
    setTrap,
    /** Returns 'bot' to silently drop the request, a message to show the visitor, or null when fine. */
    check(): 'bot' | string | null {
      if (trap) return 'bot';
      if (Date.now() - started.current < MIN_FILL_MS) return 'Please take a moment to review the form, then submit again.';
      const last = Number(localStorage.getItem(KEY) ?? 0);
      if (Date.now() - last < COOLDOWN_MS) return 'Please wait a few seconds before sending another request.';
      return null;
    },
    mark() {
      localStorage.setItem(KEY, String(Date.now()));
    },
  };
}

/** Invisible to people, tempting to bots. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>
        Website
        <input tabIndex={-1} autoComplete="off" name="website" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}
