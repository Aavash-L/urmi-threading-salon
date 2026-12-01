import Link from "next/link";
import { BUSINESS } from "@/lib/constants";

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] items-center bg-blush-50 pt-32 pb-20">
      <div className="mx-auto max-w-xl px-4 text-center">
        <p className="font-serif text-7xl font-bold text-brand-gradient">404</p>
        <h1 className="mt-4 font-serif text-3xl font-bold text-charcoal">This page wandered off</h1>
        <p className="mt-3 text-gray-600">The page you&apos;re looking for doesn&apos;t exist or has moved. Here are a few places to go instead.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="rounded-full bg-brand-gradient px-6 py-3 font-semibold text-white shadow-md">Go home</Link>
          <Link href="/pricing" className="rounded-full border-2 border-brand-purple px-6 py-3 font-semibold text-brand-purple">See prices</Link>
          <a href={`tel:${BUSINESS.phoneRaw}`} className="rounded-full border-2 border-brand-purple px-6 py-3 font-semibold text-brand-purple">Call {BUSINESS.phone}</a>
        </div>
      </div>
    </section>
  );
}
