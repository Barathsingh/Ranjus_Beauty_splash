import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getAddons, getGallery, getInstagram, getMehendi, getPackages, useData } from '../lib/api';
import { inr, SITE } from '../lib/config';
import { Lightbox } from './Lightbox';
import { Img, Reveal, SectionTitle } from './ui';
import type { GalleryItem, MehendiDesign, Pkg } from '../lib/types';

function Tabs<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="mb-10 flex flex-wrap justify-center gap-2" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full border px-5 py-2 text-xs uppercase tracking-[0.18em] transition ${
            value === o.value ? 'border-gold bg-gold text-ongold' : 'border-line text-fg/80 hover:border-gold hover:text-gold'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export { Tabs };

// ---------- Packages ----------
const pkgTabs = [
  { value: 'all', label: 'All' },
  { value: 'bridal', label: 'Bridal' },
  { value: 'party', label: 'Party & Hair' },
  { value: 'mehendi', label: 'Mehendi' },
  { value: 'combo', label: 'Combos' },
] as const;

function PackageCard({ pkg, index }: { pkg: Pkg; index: number }) {
  return (
    <Reveal delay={(index % 3) * 80}>
      <article className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:border-gold">
        <div className="aspect-[4/3] overflow-hidden">
          <Img src={pkg.image_url} alt={pkg.name} label={pkg.name} className="transition duration-700 group-hover:scale-105" />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="eyebrow">{pkg.tagline}</p>
          <h3 className="mt-2 text-3xl">{pkg.name}</h3>
          <p className="mt-3 text-sm text-muted">{pkg.description}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {pkg.features.map((f) => (
              <li key={f} className="rounded-full border border-line px-3 py-1 text-xs text-gold">{f}</li>
            ))}
          </ul>
          {pkg.includes.length > 0 && (
            <ul className="mt-4 space-y-1 text-sm text-fg/80">
              {pkg.includes.map((f) => (
                <li key={f}><span className="mr-2 text-gold">✦</span>{f}</li>
              ))}
            </ul>
          )}
          <div className="mt-auto flex items-end justify-between pt-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted">{pkg.price_note}</p>
              <p className="font-display text-3xl text-gold">{inr(pkg.price)}</p>
            </div>
            <Link to={`/book?package=${encodeURIComponent(pkg.name)}`} className="btn btn-ghost !px-5 !py-2.5">Book this</Link>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Packages({ limit }: { limit?: number }) {
  const { data, loading } = useData(getPackages, []);
  const [tab, setTab] = useState<(typeof pkgTabs)[number]['value']>('all');
  const list = data.filter((p) => tab === 'all' || p.category === tab).slice(0, limit);
  return (
    <section id="services" className="container-x py-20">
      <SectionTitle eyebrow="Signature packages" intro="Every look is tailored to your skin, outfit and celebration, with hygiene-first, sanitised products every single time.">
        Made for your <em>moment.</em>
      </SectionTitle>
      <Tabs value={tab} onChange={setTab} options={[...pkgTabs]} />
      {loading ? (
        <p className="text-center text-muted">Loading…</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => <PackageCard key={p.id} pkg={p} index={i} />)}
        </div>
      )}
      {limit && (
        <div className="mt-10 text-center">
          <Link to="/services" className="btn btn-ghost">View all packages</Link>
        </div>
      )}
    </section>
  );
}

// ---------- Add-ons / policies ----------
export function Addons() {
  const { data } = useData(getAddons, []);
  const group = (g: 'additional' | 'trial') => data.filter((a) => a.grp === g);
  const Row = ({ label, price }: { label: string; price: string }) => (
    <li className="flex items-baseline justify-between gap-4 border-b border-line/60 py-2.5 text-sm">
      <span>{label}</span>
      <span className="text-gold">{price}</span>
    </li>
  );
  return (
    <section className="container-x py-20">
      <SectionTitle eyebrow="The fine print, made simple">Add-ons &amp; <em>details</em></SectionTitle>
      <p className="-mt-6 mb-10 text-center text-sm text-muted">Every bridal package includes lashes, a traditional bindi, non-powered colour lenses and one hair extension or sowri.</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal className="card p-7">
          <h3 className="mb-3 text-2xl">Additional charges</h3>
          <ul>{group('additional').map((a) => <Row key={a.id} label={a.label} price={a.price_label} />)}</ul>
        </Reveal>
        <Reveal className="card p-7" delay={100}>
          <h3 className="mb-3 text-2xl">Trials</h3>
          <ul>{group('trial').map((a) => <Row key={a.id} label={a.label} price={a.price_label} />)}</ul>
          <p className="mt-4 text-xs text-muted">Trial charges are non-refundable and not adjusted against booking.</p>
        </Reveal>
        <Reveal className="card p-7">
          <h3 className="mb-3 text-2xl">Booking</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li>✦ Booking is confirmed once your event date, time and venue are final.</li>
            <li>✦ Prices are indicative and exclude applicable taxes. Travel charges depend on the venue.</li>
          </ul>
        </Reveal>
        <Reveal className="card p-7" delay={100}>
          <h3 className="mb-3 text-2xl">Service etiquette</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li>✦ Home-visit and destination services are available.</li>
            <li>✦ All products are sanitised and cleaned after every use.</li>
            <li>✦ Only one person may accompany the bride during the makeover.</li>
            <li>✦ Custom requests? Let us know in advance on WhatsApp.</li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

// ---------- Process ----------
export function Process() {
  const steps = [
    ['Say hello', 'Message us on WhatsApp or fill the form with your date, venue and the looks you love.'],
    ['Plan your look', 'We plan your skin prep, makeup, hair and mehendi around your outfit and celebration.'],
    ['Trial', 'Try your makeup and hairdo in advance so the big day has no surprises.'],
    ['Your big day', 'A relaxed, roughly three-hour makeover, at your home or venue.'],
  ];
  return (
    <section className="border-y border-line bg-surface py-20">
      <div className="container-x">
        <SectionTitle eyebrow="Your bridal journey">Four easy <em>steps.</em></SectionTitle>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d], i) => (
            <Reveal key={t} delay={i * 90} className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-gold font-display text-2xl text-gold">{i + 1}</div>
              <h4 className="text-2xl">{t}</h4>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Portfolio ----------
const galTabs = [
  { value: 'all', label: 'All' },
  { value: 'bridal', label: 'Bridal' },
  { value: 'mehendi', label: 'Mehendi' },
  { value: 'party', label: 'Party' },
] as const;

export function PortfolioGrid({ limit, showTabs = true }: { limit?: number; showTabs?: boolean }) {
  const { data } = useData(getGallery, [] as GalleryItem[]);
  const [tab, setTab] = useState<(typeof galTabs)[number]['value']>('all');
  const [open, setOpen] = useState<number | null>(null);
  const list = data.filter((g) => tab === 'all' || g.category === tab).slice(0, limit);
  return (
    <>
      {showTabs && <Tabs value={tab} onChange={setTab} options={[...galTabs]} />}
      <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
        {list.map((g, i) => (
          <button
            key={g.id}
            onClick={() => setOpen(i)}
            className={`group relative block w-full overflow-hidden rounded-2xl border border-line break-inside-avoid ${i % 3 === 0 ? 'aspect-[3/4]' : i % 3 === 1 ? 'aspect-square' : 'aspect-[4/5]'}`}
            aria-label={`Open ${g.title}`}
          >
            <Img src={g.image_url} alt={g.title} label={g.title} className="transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-left text-xs uppercase tracking-widest text-white opacity-0 transition group-hover:opacity-100">{g.title}</span>
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="text-center text-muted">No looks here yet.</p>}
      <Lightbox items={list} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </>
  );
}

// ---------- Mehendi ----------
const mehTabs = [
  { value: 'all', label: 'All designs' },
  { value: 'bridal', label: 'Bridal' },
  { value: 'arabic', label: 'Arabic' },
  { value: 'simple', label: 'Simple' },
  { value: 'kids', label: 'Kids' },
] as const;

export function MehendiCatalogue({ limit, showTabs = true }: { limit?: number; showTabs?: boolean }) {
  const { data } = useData(getMehendi, [] as MehendiDesign[]);
  const [tab, setTab] = useState<(typeof mehTabs)[number]['value']>('all');
  const [open, setOpen] = useState<number | null>(null);
  const list = data.filter((g) => tab === 'all' || g.style === tab).slice(0, limit);
  return (
    <>
      {showTabs && <Tabs value={tab} onChange={setTab} options={[...mehTabs]} />}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.map((g, i) => (
          <button key={g.id} onClick={() => setOpen(i)} className="group card overflow-hidden text-left transition hover:border-gold" aria-label={`Open ${g.title}`}>
            <div className="aspect-[4/5] overflow-hidden">
              <Img src={g.image_url} alt={g.title} label={g.title} className="transition duration-700 group-hover:scale-105" />
            </div>
            <div className="flex items-center justify-between p-3 text-sm">
              <span>{g.title}</span>
              <span className="text-xs uppercase tracking-widest text-gold">{g.style}</span>
            </div>
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="text-center text-muted">No designs here yet.</p>}
      <Lightbox items={list} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </>
  );
}

// ---------- Instagram ----------
export function InstagramSection() {
  const { data } = useData(getInstagram, []);
  return (
    <section className="border-t border-line bg-surface py-20">
      <div className="container-x">
        <SectionTitle eyebrow="Straight from Instagram" intro={`Follow ${SITE.instagramHandle} for fresh looks, reels and behind-the-scenes.`}>
          Reels &amp; <em>posts</em>
        </SectionTitle>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {data.slice(0, 8).map((p) => (
            <a key={p.id} href={p.post_url} target="_blank" rel="noreferrer" className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-line">
              <Img src={p.image_url} alt={p.caption || 'Instagram post'} label={p.caption} className="transition duration-700 group-hover:scale-105" />
              {p.is_reel && <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[0.65rem] uppercase tracking-widest text-gold">▶ Reel</span>}
            </a>
          ))}
        </div>
        <div className="mt-10 text-center">
          <a href={SITE.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost">Follow {SITE.instagramHandle} ↗</a>
        </div>
      </div>
    </section>
  );
}
