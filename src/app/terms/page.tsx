import type { Metadata } from "next";
import LegalPage from "@/components/templates/LegalPage";
import { BUSINESS, SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using the Urmi Threading Salon website and online booking.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="December 1, 2026">
      <div>
        <h2>Using this website</h2>
        <p>This website gives information about {BUSINESS.name} and lets you request appointments. Please use it only for those purposes and don&apos;t try to disrupt it, misuse the booking form, or access areas meant for staff.</p>
      </div>
      <div>
        <h2>Appointments</h2>
        <ul>
          <li>Please give accurate contact details so we can reach you about your booking.</li>
          <li>If you need to cancel or reschedule, call us at <a href={`tel:${BUSINESS.phoneRaw}`}>{BUSINESS.phone}</a>.</li>
          <li>Walk-ins are welcome; a booking holds your preferred time.</li>
        </ul>
      </div>
      <div>
        <h2>Prices and offers</h2>
        <p>Prices shown are starting prices and may vary with the service needed. Offers are subject to the conditions shown with them. We may update prices and offers at any time.</p>
      </div>
      <div>
        <h2>Accuracy</h2>
        <p>We work to keep this website accurate and up to date, but information such as hours or prices may change. If something matters for your visit, please call to confirm.</p>
      </div>
      <div>
        <h2>Privacy</h2>
        <p>How we handle your information is explained in our <a href="/privacy">Privacy Policy</a>.</p>
      </div>
      <div>
        <h2>Contact</h2>
        <p>{BUSINESS.name}, {BUSINESS.address.full} · <a href={`tel:${BUSINESS.phoneRaw}`}>{BUSINESS.phone}</a></p>
      </div>
    </LegalPage>
  );
}
