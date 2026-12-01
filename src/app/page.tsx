import type { Metadata } from "next";
import { SITE_URL, RATING_LABEL } from "@/lib/constants";
import Hero from "@/components/sections/Hero";
import QuickInfo from "@/components/sections/QuickInfo";
import ServicesMarquee from "@/components/motion/ServicesMarquee";
import WaxOffers from "@/components/sections/WaxOffers";
import Services from "@/components/sections/Services";
import About from "@/components/sections/About";
import ThreadingDifference from "@/components/sections/ThreadingDifference";
import Testimonials from "@/components/sections/Testimonials";
import LoyaltyCard from "@/components/sections/LoyaltyCard";
import Booking from "@/components/sections/Booking";
import FAQ from "@/components/sections/FAQ";
import Contact from "@/components/sections/Contact";

export const metadata: Metadata = {
  title: "Eyebrow Threading Salon in Wayne, NJ",
  description:
    `Wayne NJ's most trusted threading salon since 2010. Walk-in eyebrow threading, waxing, facials & henna. ${RATING_LABEL} ★ · (973) 653-9322.`,
  alternates: { canonical: SITE_URL },
  keywords: [
    "threading salon Wayne NJ",
    "eyebrow threading near me",
    "best eyebrow threading Wayne NJ",
    "eyebrow salon Wayne NJ",
  ],
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <ServicesMarquee />
      <QuickInfo />
      <WaxOffers />
      <Services />
      <About />
      <ThreadingDifference />
      <Testimonials />
      <LoyaltyCard />
      <Booking />
      <Contact />
      <FAQ />
    </>
  );
}
