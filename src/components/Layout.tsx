import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { SITE, callHref, whatsappLink } from '../lib/config';
import { useTheme } from '../lib/theme';

const links = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/mehendi', label: 'Mehendi' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const cls = ({ isActive }: { isActive: boolean }) =>
    `text-xs uppercase tracking-[0.2em] transition-colors hover:text-gold ${isActive ? 'text-gold' : 'text-fg/80'}`;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Link to="/" className="font-display text-2xl" onClick={() => setOpen(false)}>
          Ranjus <em className="gold-text pr-1">Beauty Splash</em>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={cls}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button onClick={toggle} aria-label="Toggle dark / light mode" className="h-9 w-9 rounded-full border border-line text-gold hover:bg-surface2">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <Link to="/admin" aria-label="Admin login" title="Admin login" onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-gold hover:bg-surface2">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
            </svg>
          </Link>
          <Link to="/book" className="btn btn-gold hidden !px-5 !py-2.5 sm:inline-flex">Book now</Link>
          <button className="h-9 w-9 rounded-full border border-line text-gold md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-bg px-5 pb-5 pt-3 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-4">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={cls} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            <Link to="/book" className="btn btn-gold" onClick={() => setOpen(false)}>Book now</Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="container-x grid gap-10 py-14 md:grid-cols-3">
        <div>
          <p className="font-display text-3xl">Ranjus <em>Beauty Splash</em></p>
          <p className="mt-3 max-w-xs text-sm text-muted">Luxury bridal makeup, hairstyling and mehendi by {SITE.artist}. Home-visit and destination service available.</p>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3">Explore</p>
          <ul className="space-y-2 text-muted">
            {links.map((l) => (
              <li key={l.to}><Link className="hover:text-gold" to={l.to}>{l.label}</Link></li>
            ))}
            <li><Link className="hover:text-gold" to="/book">Book / Trial</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3">Connect</p>
          <ul className="space-y-2 text-muted">
            <li><a className="hover:text-gold" href={SITE.instagram} target="_blank" rel="noreferrer">Instagram {SITE.instagramHandle}</a></li>
            <li><a className="hover:text-gold" href={whatsappLink('Hi Ranjus Beauty Splash!')} target="_blank" rel="noreferrer">WhatsApp</a></li>
            {SITE.phone && <li><a className="hover:text-gold" href={callHref}>{SITE.phone}</a></li>}
            {SITE.email && <li>{SITE.email}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} Ranjus Beauty Splash. All rights reserved. ·{' '}
        <Link to="/admin" className="hover:text-gold">Admin</Link>
      </div>
    </footer>
  );
}

export function ContactFloat() {
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-3">
      {callHref && (
        <a
          href={callHref}
          aria-label="Call us"
          title="Call us"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-gold to-golddeep text-ongold shadow-xl transition hover:scale-105"
        >
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
          </svg>
        </a>
      )}
      <a
        href={whatsappLink("Hi Ranjus Beauty Splash! I'd like to know more about your services.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105"
      >
        <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden="true">
          <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.8 2 6.8L3 29l6.6-2c1.9 1 4 1.6 6.4 1.6 7.2 0 13-5.7 13-12.8S23.200 3 16 3zm0 23.200c-2.100 0-4-.6-5.700-1.600l-.4-.2-3.900 1.200 1.300-3.800-.3-.4c-1.200-1.800-1.800-3.800-1.800-6 0-5.900 4.900-10.700 10.800-10.700s10.800 4.800 10.800 10.700S21.900 26.200 16 26.200zm5.900-8c-.3-.2-1.900-.9-2.200-1-.3-.1-.5-.2-.7.200-.2.300-.8 1-1 1.200-.2.200-.4.200-.7.100-.3-.2-1.400-.5-2.600-1.600-1-.9-1.600-1.900-1.800-2.200-.2-.3 0-.5.100-.7l.5-.5c.2-.2.200-.3.300-.5.100-.2.100-.4 0-.5l-1-2.300c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.100-.8.400-.3.300-1.100 1.100-1.100 2.600s1.100 3 1.300 3.200c.2.200 2.200 3.300 5.300 4.600.7.300 1.300.5 1.800.7.7.2 1.400.2 2 .1.600-.1 1.900-.8 2.100-1.500.3-.7.300-1.400.2-1.500-.1-.1-.3-.2-.6-.4z" />
        </svg>
      </a>
    </div>
  );
}
