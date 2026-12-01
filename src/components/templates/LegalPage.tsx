import Link from "next/link";

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <section className="bg-blush-50 pt-32 pb-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-purple">Legal</p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-charcoal sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-gray-600">Last updated {updated}</p>
        <div className="mt-10 space-y-8 rounded-3xl border border-lavender-100 bg-white p-6 text-gray-700 leading-relaxed shadow-sm sm:p-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-charcoal [&_h2]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_a]:text-brand-pink [&_a]:underline">
          {children}
        </div>
        <p className="mt-8 text-center text-sm text-gray-600">
          <Link href="/" className="text-brand-pink underline">Back to home</Link>
        </p>
      </div>
    </section>
  );
}
