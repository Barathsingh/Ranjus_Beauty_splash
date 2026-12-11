import { Link } from 'react-router-dom';
import { Img, Reveal, SectionTitle } from '../components/ui';
import { InstagramSection, MehendiCatalogue, Packages, PortfolioGrid, Process } from '../components/sections';
import { getSiteImages, useData, type SiteImages } from '../lib/api';
import { SITE, whatsappLink } from '../lib/config';

const marquee = ['Muhurtham Looks', 'Reception Glam', 'Airbrush Makeup', 'HD Bridal', 'Bridal Mehendi', 'Hairdo’s', 'Saree Draping', 'Sangeet Glam', 'Arabic Mehendi'];

export default function Home() {
  const { data: photos } = useData<SiteImages>(getSiteImages, {});
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(216,184,120,0.18),transparent_55%)]" />
        <div className="container-x relative grid min-h-[84vh] items-center gap-10 py-16 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-5">{SITE.tagline} · Home-visit &amp; destination</p>
            <h1 className="text-6xl leading-[1.02] sm:text-7xl lg:text-8xl">
              Unveil <br /> the <em>best</em> <br /> version of <em>you.</em>
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted">
              Beauty isn’t about changing who you are. It’s about celebrating what makes you unique: luxury bridal, muhurtham, reception and party glam, with intricate bridal mehendi, by {SITE.artist}.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/book" className="btn btn-gold">Book your date</Link>
              <Link to="/services" className="btn btn-ghost">Check services</Link>
            </div>
            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-5">
              <div><dt className="text-xs uppercase tracking-widest text-muted">Airbrush &amp; HD</dt><dd className="font-display text-2xl text-gold">Sweat-proof finish</dd></div>
              <div><dt className="text-xs uppercase tracking-widest text-muted">Service</dt><dd className="font-display text-2xl text-gold">Home visit &amp; destination</dd></div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-2 rounded-[2.5rem] border border-line sm:-inset-3" />
            <div className={`relative overflow-hidden rounded-[2rem] border border-gold/40 bg-[linear-gradient(160deg,var(--surface-2),var(--surface))] ${photos.hero ? '' : 'aspect-[4/5]'}`}>
              {photos.hero ? (
                <Img src={photos.hero} alt="Bridal look by Ranjani" natural priority />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_30%_20%,rgba(216,184,120,0.3),transparent_60%)] text-center">
                  <span className="font-display text-9xl italic gold-text">R</span>
                  <span className="eyebrow">Ranjus Beauty Splash</span>
                </div>
              )}
            </div>
            <a href={SITE.instagram} target="_blank" rel="noreferrer" className="card absolute -bottom-5 -left-3 px-5 py-3 text-sm shadow-xl">
              <span className="text-gold">{SITE.instagramHandle}</span><br /><span className="text-xs text-muted">Follow on Instagram</span>
            </a>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-line bg-surface py-4" aria-hidden="true">
        <div className="marquee">
          {[...marquee, ...marquee].map((m, i) => (
            <span key={i} className="mx-8 whitespace-nowrap font-display text-2xl italic text-gold/90">
              {m} <span className="mx-8 text-fg/30">✦</span>
            </span>
          ))}
        </div>
      </div>

      <section className="container-x grid items-center gap-12 py-24 lg:grid-cols-2">
        <Reveal>
          <div className={`relative mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] border border-line bg-[linear-gradient(160deg,var(--surface-2),var(--surface))] ${photos.about ? '' : 'aspect-[4/5]'}`}>
            {photos.about ? (
              <Img src={photos.about} alt={`${SITE.artist}, makeup and mehendi artist`} natural />
            ) : (
              <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_70%_80%,rgba(216,184,120,0.25),transparent_60%)]">
                <span className="font-display text-8xl italic text-gold/80">{SITE.artist[0]}</span>
              </div>
            )}
          </div>
        </Reveal>
        <Reveal delay={100}>
          <p className="eyebrow mb-3">Meet the artist</p>
          <h2 className="text-5xl">Hello, <em>beautiful</em></h2>
          <p className="mt-5 text-muted">
            I’m {SITE.artist}, the artist behind Ranjus Beauty Splash. To me, makeup isn’t about covering up. It’s about revealing the glow that already exists within you and giving every bride a look that turns heads and still feels like her.
          </p>
          <p className="mt-4 text-muted">
            From airbrush and HD bridal makeup to hairstyling, saree draping and intricate bridal mehendi, I walk with you from the first conversation to the final touch-up. I come to you, whether it’s your home or a destination venue, so your bridal journey stays joyful and stress-free.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-3 text-center sm:grid-cols-3 sm:gap-4">
            {[['Home visit', 'Service'], ['Destination', 'Weddings'], ['HD & Airbrush', 'Bridal makeup']].map(([a, b]) => (
              <div key={a} className="card p-4"><p className="font-display text-2xl text-gold">{a}</p><p className="text-xs uppercase tracking-widest text-muted">{b}</p></div>
            ))}
          </div>
          <a href={whatsappLink('Hi Ranjani! I would like to plan my bridal look.')} target="_blank" rel="noreferrer" className="btn btn-ghost mt-8">Chat on WhatsApp</a>
        </Reveal>
      </section>

      <Packages limit={6} />
      <Process />

      <section className="container-x py-24">
        <SectionTitle eyebrow="Our portfolio">Beautiful <em>brides</em></SectionTitle>
        <PortfolioGrid limit={8} showTabs={false} />
        <div className="mt-10 text-center"><Link to="/portfolio" className="btn btn-ghost">See full portfolio</Link></div>
      </section>

      <section className="border-y border-line bg-surface py-24">
        <div className="container-x">
          <SectionTitle eyebrow="Mehendi catalogue" intro="Bridal, Arabic, simple and kids designs. Pick your favourites and share them with me.">
            Henna <em>artistry</em>
          </SectionTitle>
          <MehendiCatalogue limit={4} showTabs={false} />
          <div className="mt-10 text-center"><Link to="/mehendi" className="btn btn-ghost">Browse all designs</Link></div>
        </div>
      </section>

      <InstagramSection />

      <section className="container-x py-24 text-center">
        <Reveal>
          <h2 className="text-5xl sm:text-6xl">Ready to look <em>stunning?</em></h2>
          <p className="mx-auto mt-4 max-w-lg text-muted">Dates fill up quickly in the wedding season. Reserve yours or book a trial to try your look in advance.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/book" className="btn btn-gold">Book now</Link>
            <Link to="/book?type=trial" className="btn btn-ghost">Book a trial</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
