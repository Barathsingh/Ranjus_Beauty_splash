import { useEffect, useRef, type ReactNode } from 'react';

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('in');
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function SectionTitle({ eyebrow, children, intro, center = true }: { eyebrow: string; children: ReactNode; intro?: string; center?: boolean }) {
  return (
    <Reveal className={`mb-12 ${center ? 'text-center' : ''}`}>
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h2 className="text-4xl leading-tight sm:text-5xl">{children}</h2>
      {intro && <p className={`mt-4 max-w-2xl text-muted ${center ? 'mx-auto' : ''}`}>{intro}</p>}
      <div className={`divider-gold mt-6 w-24 ${center ? 'mx-auto' : ''}`} />
    </Reveal>
  );
}

/**
 * Shows the image, or an elegant branded placeholder when no image is set yet.
 * Photos are never cropped:
 * - default: the whole photo is shown inside the card, and a soft blurred copy of the same photo fills any spare space.
 * - `natural`: the box takes the photo's own shape (used by the gallery and the home page portraits).
 */
export function Img({
  src,
  alt,
  label,
  className = '',
  priority = false,
  natural = false,
}: {
  src?: string | null;
  alt: string;
  label?: string;
  className?: string;
  priority?: boolean;
  natural?: boolean;
}) {
  if (src && natural)
    return <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchPriority: 'high' as const } : {})} className={`block h-auto w-full ${className}`} />;

  if (src) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-surface2">
        <img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-2xl" />
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          {...(priority ? { fetchPriority: 'high' as const } : {})}
          className={`relative h-full w-full object-contain ${className}`}
        />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_30%_20%,rgba(216,184,120,0.22),transparent_60%),linear-gradient(160deg,var(--surface-2),var(--surface))] text-gold ${className}`}
    >
      <span className="font-display text-5xl italic opacity-80">R</span>
      {label && <span className="max-w-full break-words px-3 text-center text-[0.7rem] uppercase tracking-[0.2em] opacity-70">{label}</span>}
    </div>
  );
}
