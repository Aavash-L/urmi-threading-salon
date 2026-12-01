const ITEMS = ["Eyebrow threading", "Full face", "Upper lip", "Waxing", "Facials", "Henna", "Men's brows", "Walk-ins welcome"];

/** Slow-scrolling strip of services. CSS-only so it costs nothing on phones. */
export default function ServicesMarquee() {
  const row = ITEMS.map((t) => (
    <span key={t} className="flex items-center gap-8 pr-8">
      <span className="font-serif italic text-2xl sm:text-3xl text-charcoal/80 whitespace-nowrap">{t}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="text-brand-pink shrink-0"><path d="M12 2c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8z" fill="currentColor" /></svg>
    </span>
  ));
  return (
    <div className="relative overflow-hidden border-y border-lavender-100 bg-white py-5 marquee-mask" aria-hidden="true">
      <div className="flex w-max marquee-track">{row}{row}</div>
    </div>
  );
}
