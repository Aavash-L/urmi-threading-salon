import type { Metadata } from "next";
import LegalPage from "@/components/templates/LegalPage";
import { BUSINESS, SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Urmi Threading Salon collects, uses and protects the information you share when booking online.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 1, 2026">
      <div>
        <h2>What we collect</h2>
        <p>When you request an appointment online we collect your name, phone number, email address, the service you chose, your preferred date and time, and any notes you add. We don&apos;t collect payment details on this website.</p>
      </div>
      <div>
        <h2>How we use it</h2>
        <ul>
          <li>To confirm, manage and, if needed, cancel your appointment.</li>
          <li>To send you appointment emails, such as your confirmation.</li>
          <li>To notify salon staff that a new booking came in.</li>
        </ul>
        <p className="mt-3">We don&apos;t sell your information or use it for advertising.</p>
      </div>
      <div>
        <h2>Who processes it</h2>
        <p>We use a small number of service providers to run the booking system: a secure database to store bookings, an email provider to send appointment emails, and our website host. They process your information only to provide these services to us.</p>
      </div>
      <div>
        <h2>Cookies</h2>
        <p>This website doesn&apos;t use advertising or tracking cookies. The only cookie we set is a secure sign-in cookie for salon staff using the admin area.</p>
      </div>
      <div>
        <h2>How long we keep it</h2>
        <p>We keep booking records only as long as we need them to run the salon and meet our legal obligations, then delete them.</p>
      </div>
      <div>
        <h2>Your choices</h2>
        <p>You can ask us to see, correct or delete the information we hold about you. Call us at <a href={`tel:${BUSINESS.phoneRaw}`}>{BUSINESS.phone}</a> or visit us at {BUSINESS.address.full}.</p>
      </div>
      <div>
        <h2>Security</h2>
        <p>Your information is sent over an encrypted connection (HTTPS) and stored with access limited to salon staff.</p>
      </div>
      <div>
        <h2>Changes</h2>
        <p>If we change this policy we&apos;ll update it on this page and change the date above.</p>
      </div>
    </LegalPage>
  );
}
