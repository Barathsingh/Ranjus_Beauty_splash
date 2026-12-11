import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DatePicker, prettyDate } from '../components/DatePicker';
import { SectionTitle } from '../components/ui';
import { getPackages, getUnavailableDates, submitBooking, useData } from '../lib/api';
import { TRIAL_SLOTS, SITE, whatsappLink } from '../lib/config';
import { Honeypot, useSpamGuard } from '../lib/spam';
import { isSupabaseConfigured } from '../lib/supabase';
import type { BookingType, NewBooking } from '../lib/types';

const TYPES: { value: BookingType; label: string; blurb: string }[] = [
  { value: 'booking', label: 'Book event', blurb: 'Reserve your wedding or event date.' },
  { value: 'trial', label: 'Book trial', blurb: 'Try your look in advance (chargeable).' },
];

const empty = { name: '', phone: '', email: '', package_name: '', event_date: '', event_time: '', venue_type: 'home' as NewBooking['venue_type'], location: '', notes: '' };

function buildMessage(type: BookingType, f: typeof empty) {
  const title = type === 'booking' ? 'booking' : 'trial booking';
  return [
    `Hi ${SITE.artist}, I just requested a ${title} on your website.`,
    `Name: ${f.name}`,
    f.package_name && `Service: ${f.package_name}`,
    `Date: ${prettyDate(f.event_date)}${f.event_time ? ` at ${f.event_time}` : ''}`,
    `Venue: ${f.venue_type}${f.location ? ` - ${f.location}` : ''}`,
    f.notes && `Notes: ${f.notes}`,
    'Please confirm availability. Thank you!',
  ].filter(Boolean).join('\n');
}

export default function Book() {
  const [params] = useSearchParams();
  const initialType = TYPES.find((t) => t.value === params.get('type'))?.value ?? 'booking';
  const [type, setType] = useState<BookingType>(initialType);
  const [form, setForm] = useState({ ...empty, package_name: params.get('package') ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState<{ message: string } | null>(null);
  const guard = useSpamGuard();

  const { data: packages } = useData(getPackages, []);
  const { data: unavailable } = useData(getUnavailableDates, [] as string[]);

  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };

  // Blocked dates only matter for event bookings.
  const blockedDates = type === 'booking' ? unavailable : [];

  function validate() {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Please enter your name';
    if (form.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a valid phone number';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.event_date) e.event_date = 'Please choose a date';
    else if (blockedDates.includes(form.event_date)) e.event_date = 'That date is already booked';
    if (!form.event_time) e.event_time = type === 'booking' ? 'Please enter the event / makeup time' : 'Please pick a time slot';
    if (!form.location.trim()) e.location = 'Please add the venue / city';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    const verdict = guard.check();
    if (verdict === 'bot') {
      setDone({ message: buildMessage(type, form) });
      return;
    }
    if (verdict) {
      setServerError(verdict);
      return;
    }
    setSubmitting(true);
    setServerError('');
    try {
      await submitBooking({
        type,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        package_name: form.package_name,
        event_date: form.event_date,
        event_time: form.event_time,
        venue_type: form.venue_type,
        location: form.location.trim(),
        notes: form.notes.trim(),
      });
      setDone({ message: buildMessage(type, form) });
      guard.mark();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong. Please try again or message us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <section className="container-x max-w-xl py-24 text-center">
        <div className="card p-10">
          <p className="text-5xl text-gold">✦</p>
          <h1 className="mt-4 text-4xl">Request <em>received</em></h1>
          <p className="mt-3 text-muted">Thank you, {form.name.split(' ')[0]}! To confirm your slot quickly, send us the details on WhatsApp. We’ll reply shortly.</p>
          {!isSupabaseConfigured && <p className="mt-3 text-xs text-gold">Demo mode: Supabase isn’t connected yet, so this request was not saved.</p>}
          <a href={whatsappLink(done.message)} target="_blank" rel="noreferrer" className="btn btn-gold mt-8 w-full">Confirm on WhatsApp</a>
          <Link to="/" className="btn btn-ghost mt-3 w-full">Back to home</Link>
        </div>
      </section>
    );
  }

  const Err = ({ k }: { k: string }) => (errors[k] ? <p role="alert" className="mt-1 text-xs text-red-400">{errors[k]}</p> : null);

  return (
    <section className="container-x max-w-4xl py-16">
      <SectionTitle eyebrow="Reserve your date" intro="Choose what you need, pick a date and we’ll confirm on WhatsApp.">
        Book <em>Ranjani</em>
      </SectionTitle>

      <div className="mb-8 grid gap-3 sm:grid-cols-3" role="tablist">
        {TYPES.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={type === t.value}
            onClick={() => { setType(t.value); setErrors({}); setForm((f) => ({ ...f, event_time: '' })); }}
            className={`rounded-2xl border p-4 text-left transition ${type === t.value ? 'border-gold bg-gold/10' : 'border-line hover:border-gold'}`}
          >
            <p className="font-display text-xl text-gold">{t.label}</p>
            <p className="text-xs text-muted">{t.blurb}</p>
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} noValidate className="card relative grid gap-6 p-6 sm:p-8 md:grid-cols-2">
        <Honeypot value={guard.trap} onChange={guard.setTrap} />
        <div>
          <label className="label" htmlFor="name">Full name *</label>
          <input id="name" className="field" maxLength={80} value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
          <Err k="name" />
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone / WhatsApp *</label>
          <input id="phone" className="field" maxLength={20} inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" />
          <Err k="phone" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email (optional)</label>
          <input id="email" type="email" className="field" maxLength={120} value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
          <Err k="email" />
        </div>

        <div>
          <label className="label" htmlFor="pkg">Service / package</label>
          <select id="pkg" className="field" value={form.package_name} onChange={(e) => set('package_name', e.target.value)}>
            <option value="">Not sure yet</option>
            {packages.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
            {form.package_name && !packages.some((p) => p.name === form.package_name) && <option value={form.package_name}>{form.package_name}</option>}
          </select>
        </div>

        <div className="md:col-span-2 grid gap-6 md:grid-cols-2">
          <div>
            <label className="label">{type === 'booking' ? 'Event date *' : 'Preferred date *'}</label>
            <DatePicker value={form.event_date} onChange={(d) => set('event_date', d)} unavailable={blockedDates} />
            {form.event_date && <p className="mt-2 text-sm text-gold">{prettyDate(form.event_date)}</p>}
            <Err k="event_date" />
          </div>
          <div className="space-y-6">
            <div>
              <label className="label" htmlFor="time">{type === 'booking' ? 'Makeup / event time *' : 'Time slot *'}</label>
              {type === 'booking' ? (
                <input id="time" type="time" className="field" value={form.event_time} onChange={(e) => set('event_time', e.target.value)} />
              ) : (
                <select id="time" className="field" value={form.event_time} onChange={(e) => set('event_time', e.target.value)}>
                  <option value="">Select a slot</option>
                  {TRIAL_SLOTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              )}
              <Err k="event_time" />
            </div>
            <div>
              <label className="label" htmlFor="venue">Service location</label>
              <select id="venue" className="field" value={form.venue_type} onChange={(e) => set('venue_type', e.target.value as NewBooking['venue_type'])}>
                <option value="home">Home visit</option>
                <option value="destination">Destination / venue</option>
                <option value="studio">Studio</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="loc">Venue address / city *</label>
              <input id="loc" className="field" maxLength={300} value={form.location} onChange={(e) => set('location', e.target.value)} />
              <Err k="location" />
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="label" htmlFor="notes">Notes (looks you love, outfit, number of people…)</label>
          <textarea id="notes" rows={3} className="field" maxLength={1000} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        </div>

        {serverError && <p role="alert" className="md:col-span-2 text-sm text-red-400">{serverError}</p>}
        <div className="md:col-span-2">
          <button className="btn btn-gold w-full sm:w-auto" disabled={submitting}>{submitting ? 'Sending…' : 'Submit request'}</button>
          <p className="mt-3 text-xs text-muted">We’ll send you a WhatsApp reminder before your appointment.</p>
        </div>
      </form>
    </section>
  );
}
