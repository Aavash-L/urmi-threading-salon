"use client";

import { useEffect, useState } from "react";

/** Renders the email only in the browser, so simple scrapers reading the HTML never see it. */
export default function ProtectedEmail({ user, domain, className = "" }: { user: string; domain: string; className?: string }) {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => setEmail(`${user}@${domain}`), [user, domain]);
  if (!email) return <span className={className}>Email us</span>;
  return (
    <a href={`mailto:${email}`} className={className}>
      {email}
    </a>
  );
}
