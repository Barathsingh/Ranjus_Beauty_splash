import { useState, type FormEvent } from 'react';
import { SectionTitle } from '../components/ui';
import { submitEnquiry } from '../lib/api';
import { SITE, callHref, whatsappLink } from '../lib/config';
import { Honeypot, useSpamGuard } from '../lib/spam';
import { isSupabaseConfigured } from '../lib/supabase';

export default function Contact() {
  const [f, setF] = useState({ name: '', phone: '', email: '', message: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const guard = useSpamGuard();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!f.name.trim() || f.phone.replace(/\D/g, '').length < 10 || f.message.trim().length < 5) {
      setErr('Please enter your name, a valid phone number and a message.');
      return;
    }
    const verdict = guard.check();
    if (verdict === 'bot') {
      setSent(`Hi ${SITE.artist}, I'm ${f.name.trim()}.`);
      return;
    }
    if (verdict) {
      setErr(verdict);
      return;
    }
    setBusy(true);
    setErr('');
    try {
      await submitEnquiry({ ...f, name: f.name.trim(), message: f.message.trim() });
      setSent(`Hi ${SITE.artist}, I'm ${f.name.trim()}. ${f.message.trim()}\nMy number: ${f.phone}`);
      guard.mark();
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Could not send. Please try WhatsApp.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container-x max-w-5xl py-16">
      <SectionTitle eyebrow="Get in touch" intro="Questions about packages, availability or custom looks? Send an enquiry and we’ll get back to you.">
        Let’s <em>talk</em>
      </SectionTitle>
      <div className="grid gap-8 md:grid-cols-5">
        <div className="card space-y-5 p-7 md:col-span-2">
          <div><p className="eyebrow">Instagram</p><a className="text-lg hover:text-gold" href={SITE.instagram} target="_blank" rel="noreferrer">{SITE.instagramHandle}</a></div>
          <div><p className="eyebrow">WhatsApp</p><a className="text-lg hover:text-gold" href={whatsappLink('Hi Ranjus Beauty Splash!')} target="_blank" rel="noreferrer">Chat with us</a></div>
          {callHref && <div><p className="eyebrow">Phone</p><a className="text-lg hover:text-gold" href={callHref}>{SITE.phone || 'Call us'}</a></div>}
          {SITE.email && <div><p className="eyebrow">Email</p><p className="text-lg">{SITE.email}</p></div>}
          <div><p className="eyebrow">Service area</p><p className="text-muted">Home-visit and destination service available.</p></div>
        </div>

        {sent ? (
          <div className="card flex flex-col items-center justify-center p-8 text-center md:col-span-3">
            <p className="text-5xl text-gold">✦</p>
            <h2 className="mt-3 text-3xl">Enquiry <em>sent</em></h2>
            <p className="mt-2 text-muted">For the fastest reply, also send it on WhatsApp.</p>
            {!isSupabaseConfigured && <p className="mt-2 text-xs text-gold">Demo mode: Supabase isn’t connected yet, so this enquiry was not saved.</p>}
            <a href={whatsappLink(sent)} target="_blank" rel="noreferrer" className="btn btn-gold mt-6">Send on WhatsApp</a>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="card relative grid gap-5 p-7 md:col-span-3">
            <Honeypot value={guard.trap} onChange={guard.setTrap} />
            <div><label className="label" htmlFor="c-name">Name *</label><input id="c-name" className="field" maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div><label className="label" htmlFor="c-phone">Phone *</label><input id="c-phone" inputMode="tel" maxLength={20} className="field" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
              <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" type="email" maxLength={120} className="field" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            </div>
            <div><label className="label" htmlFor="c-msg">Message *</label><textarea id="c-msg" rows={5} maxLength={2000} className="field" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
            {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
            <button className="btn btn-gold" disabled={busy}>{busy ? 'Sending…' : 'Send enquiry'}</button>
          </form>
        )}
      </div>
    </section>
  );
}
