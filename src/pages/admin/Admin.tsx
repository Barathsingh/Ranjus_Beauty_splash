import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { prettyDate, toISO } from '../../components/DatePicker';
import { adminList, adminUpdate, checkIsAdmin, getSession, signIn, signOut } from '../../lib/api';
import { SITE, whatsappToCustomer } from '../../lib/config';
import { useToast } from '../../components/Toast';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { Booking, BookingStatus, Enquiry } from '../../lib/types';
import { CrudTab, crudConfigs } from './AdminCrud';
import { SiteImagesTab } from './SiteImagesTab';

const TYPE_LABEL = { booking: 'Event booking', trial: 'Trial', consultation: 'Consultation' } as const;
const STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];
const statusColor: Record<string, string> = {
  pending: 'text-amber-400 border-amber-400/50',
  confirmed: 'text-emerald-400 border-emerald-400/50',
  completed: 'text-sky-400 border-sky-400/50',
  cancelled: 'text-red-400 border-red-400/50',
};

function confirmMsg(b: Booking) {
  return `Hi ${b.name}, this is ${SITE.artist} from ${SITE.name}. Your ${TYPE_LABEL[b.type].toLowerCase()} on ${prettyDate(b.event_date)}${b.event_time ? ` at ${b.event_time}` : ''} is confirmed. Looking forward to it!`;
}
function reminderMsg(b: Booking) {
  return `Hi ${b.name}, a gentle reminder from ${SITE.name}: your ${TYPE_LABEL[b.type].toLowerCase()} is on ${prettyDate(b.event_date)}${b.event_time ? ` at ${b.event_time}` : ''}. Please let us know if anything has changed. See you soon!`;
}

function BookingsTab() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [error, setError] = useState('');
  const toast = useToast();

  const load = () => adminList<Booking>('bookings', 'event_date', true).then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const today = toISO(new Date());
  const soon = toISO(new Date(Date.now() + 3 * 86400000));
  const due = rows.filter((b) => b.status === 'confirmed' && !b.reminder_sent && b.event_date >= today && b.event_date <= soon);
  const list = rows.filter((b) => (type === 'all' || b.type === type) && (status === 'all' || b.status === status));

  async function patch(id: string, p: Partial<Booking>) {
    try {
      await adminUpdate('bookings', id, p);
      await load();
      if (p.status) toast.success(`Booking marked ${p.status}.`);
      else if (p.reminder_sent) toast.success('Reminder marked as sent.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Update failed');
    }
  }

  return (
    <div>
      <h2 className="mb-6 border-b border-line pb-4 text-3xl sm:text-4xl">Bookings</h2>
      {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}
      {due.length > 0 && (
        <div className="mb-6 rounded-2xl border border-gold bg-gold/10 p-4">
          <p className="mb-2 font-display text-xl text-gold">🔔 Reminders due ({due.length})</p>
          <ul className="space-y-2 text-sm">
            {due.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 flex-1 basis-48 [overflow-wrap:anywhere]">{b.name} · {TYPE_LABEL[b.type]} · {prettyDate(b.event_date)} {b.event_time}</span>
                <a className="btn btn-gold w-full !px-4 !py-2 sm:w-auto" target="_blank" rel="noreferrer" href={whatsappToCustomer(b.phone, reminderMsg(b))} onClick={() => patch(b.id, { reminder_sent: true })}>Send reminder</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-4 grid gap-3 sm:flex sm:flex-wrap">
        <select className="field sm:!w-auto" value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type">
          <option value="all">All types</option>
          {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="field sm:!w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <ul className="space-y-3">
        {list.map((b) => (
          <li key={b.id} className="admin-item p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 basis-60 [overflow-wrap:anywhere]">
                <p className="text-lg">{b.name} <span className="ml-1 text-xs uppercase tracking-widest text-gold">{TYPE_LABEL[b.type]}</span></p>
                <p className="text-sm text-muted">{prettyDate(b.event_date)} {b.event_time && `· ${b.event_time}`}</p>
                <p className="text-sm text-muted">{b.phone}{b.email && ` · ${b.email}`}</p>
                {b.package_name && <p className="text-sm">Service: {b.package_name}</p>}
                {b.type !== 'consultation' && <p className="text-sm text-muted">{b.venue_type}{b.location && ` · ${b.location}`}</p>}
                {b.notes && <p className="mt-1 text-sm italic text-muted">“{b.notes}”</p>}
              </div>
              <div className="flex w-full flex-col items-start gap-3 sm:w-auto sm:items-end">
                <select aria-label="Status" className={`rounded-full border bg-transparent px-3 py-1.5 text-xs uppercase tracking-widest ${statusColor[b.status]}`} value={b.status} onChange={(e) => patch(b.id, { status: e.target.value as BookingStatus })}>
                  {STATUSES.map((s) => <option key={s} className="bg-surface text-fg">{s}</option>)}
                </select>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  <a className="text-gold hover:underline" target="_blank" rel="noreferrer" href={whatsappToCustomer(b.phone, confirmMsg(b))}>WhatsApp confirm</a>
                  <a className="text-gold hover:underline" target="_blank" rel="noreferrer" href={whatsappToCustomer(b.phone, reminderMsg(b))} onClick={() => patch(b.id, { reminder_sent: true })}>Reminder{b.reminder_sent ? ' ✓' : ''}</a>
                </div>
              </div>
            </div>
          </li>
        ))}
        {list.length === 0 && <li className="text-sm text-muted">No bookings found.</li>}
      </ul>
    </div>
  );
}

function EnquiriesTab() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [error, setError] = useState('');
  const toast = useToast();
  const load = () => adminList<Enquiry>('enquiries').then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  const patch = async (id: string, status: Enquiry['status']) => {
    try { await adminUpdate('enquiries', id, { status }); await load(); toast.success(`Enquiry marked ${status}.`); } catch (e) { toast.error(e instanceof Error ? e.message : 'Update failed'); }
  };
  return (
    <div>
      <h2 className="mb-6 border-b border-line pb-4 text-3xl sm:text-4xl">Enquiries</h2>
      {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}
      <ul className="space-y-3">
        {rows.map((e) => (
          <li key={e.id} className="admin-item p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div className="min-w-0 flex-1 basis-60 [overflow-wrap:anywhere]">
                <p className="text-lg">{e.name} <span className="text-sm text-muted">· {e.phone}{e.email && ` · ${e.email}`}</span></p>
                <p className="mt-1 text-sm">{e.message}</p>
                <p className="mt-1 text-xs text-muted">{new Date(e.created_at).toLocaleString('en-IN')}</p>
              </div>
              <div className="flex w-full flex-col items-start gap-3 sm:w-auto sm:items-end">
                <select aria-label="Status" className="rounded-full border border-line bg-transparent px-3 py-1.5 text-xs uppercase tracking-widest text-gold" value={e.status} onChange={(ev) => patch(e.id, ev.target.value as Enquiry['status'])}>
                  {['new', 'replied', 'closed'].map((s) => <option key={s} className="bg-surface text-fg">{s}</option>)}
                </select>
                <a className="text-sm text-gold hover:underline" target="_blank" rel="noreferrer" href={whatsappToCustomer(e.phone, `Hi ${e.name}, this is ${SITE.artist} from ${SITE.name}. Thank you for your enquiry!`)} onClick={() => patch(e.id, 'replied')}>Reply on WhatsApp</a>
              </div>
            </div>
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-muted">No enquiries yet.</li>}
      </ul>
    </div>
  );
}

const TABS = [
  ['bookings', 'Bookings', '📅'],
  ['enquiries', 'Enquiries', '✉'],
  ['site', 'Site photos', '🖼'],
  ['packages', 'Packages & prices', '₹'],
  ['addons', 'Add-ons', '＋'],
  ['gallery', 'Portfolio', '✦'],
  ['mehendi', 'Mehendi designs', '❀'],
  ['instagram', 'Instagram', '▶'],
  ['blocked', 'Blocked dates', '⛔'],
] as const;

function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('bookings');
  const [menuOpen, setMenuOpen] = useState(false);
  const current = TABS.find(([k]) => k === tab)!;
  return (
    <section className="admin admin-container py-6 sm:py-10">
      <div className="card mb-6 flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:mb-8 sm:px-8">
        <div>
          <p className="eyebrow">Ranjus Beauty Splash</p>
          <h1 className="text-3xl sm:text-5xl">Admin <em>dashboard</em></h1>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 text-sm text-muted sm:w-auto sm:gap-4">
          <span className="w-full break-all sm:w-auto">Signed in as <span className="text-fg">{email}</span></span>
          <Link to="/" className="btn btn-ghost !px-5 !py-2.5">View site</Link>
          <button className="btn btn-ghost !px-5 !py-2.5" onClick={() => signOut()}>Sign out</button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
        <div className="card p-3 lg:sticky lg:top-24">
          <button
            className="flex w-full items-center justify-between gap-3 rounded-xl bg-gold px-4 py-3 text-left text-base font-medium text-ongold lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="admin-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="flex items-center gap-3"><span aria-hidden="true">{current[2]}</span>{current[1]}</span>
            <span aria-hidden="true">{menuOpen ? '▲' : '☰ Menu'}</span>
          </button>
          <nav id="admin-menu" aria-label="Admin sections" className={`${menuOpen ? 'mt-2 flex' : 'hidden'} flex-col gap-1 lg:mt-0 lg:flex`}>
            {TABS.map(([k, label, icon]) => (
              <button
                key={k}
                onClick={() => { setTab(k); setMenuOpen(false); }}
                aria-current={tab === k ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-base transition ${tab === k ? 'bg-gold font-medium text-ongold' : 'text-fg/85 hover:bg-surface2'}`}
              >
                <span className="w-5 text-center" aria-hidden="true">{icon}</span>
                {label}
              </button>
            ))}
          </nav>
        </div>
        <div className="card min-w-0 p-4 sm:p-8">
          {tab === 'bookings' ? <BookingsTab /> : tab === 'enquiries' ? <EnquiriesTab /> : tab === 'site' ? <SiteImagesTab /> : <CrudTab config={crudConfigs[tab]} />}
        </div>
      </div>
    </section>
  );
}

export default function Admin() {
  const [email, setEmail] = useState<string | null>(null);
  const [authorised, setAuthorised] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const verify = useMemo(
    () => async () => {
      const s = await getSession();
      setEmail(s?.user.email ?? null);
      setAuthorised(s ? await checkIsAdmin() : null);
      setChecking(false);
    },
    [],
  );

  useEffect(() => {
    if (!isSupabaseConfigured) { setChecking(false); return; }
    verify();
    const { data } = supabase.auth.onAuthStateChange(() => { verify(); });
    return () => data.subscription.unsubscribe();
  }, [verify]);

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try { await signIn(f.email, f.password); } catch (x) { setErr(x instanceof Error ? x.message : 'Login failed'); } finally { setBusy(false); }
  }

  if (!isSupabaseConfigured) {
    return (
      <section className="container-x max-w-xl py-24 text-center">
        <h1 className="text-4xl">Admin <em>panel</em></h1>
        <p className="mt-4 text-muted">Connect Supabase first: add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file, run <code>supabase/schema.sql</code>, then restart the dev server.</p>
        <Link to="/" className="btn btn-ghost mt-6">Back to site</Link>
      </section>
    );
  }
  if (checking) return <p className="py-24 text-center text-muted">Loading…</p>;
  if (email && authorised) return <Dashboard email={email} />;

  return (
    <section className="admin container-x max-w-md py-24">
      <form onSubmit={onLogin} className="card grid gap-5 p-8">
        <h1 className="text-center text-4xl">Admin <em>login</em></h1>
        {email && authorised === false && (
          <p role="alert" className="text-sm text-red-400">
            {email} is signed in but is not an admin. Add it to the <code>admins</code> table in Supabase.{' '}
            <button type="button" className="underline" onClick={() => signOut()}>Sign out</button>
          </p>
        )}
        <div><label className="label" htmlFor="a-email">Email</label><input id="a-email" type="email" required className="field" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="a-pw">Password</label><input id="a-pw" type="password" required className="field" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
        <button className="btn btn-gold" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section>
  );
}
