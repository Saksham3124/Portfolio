"use client";

import { createContext, useContext, type ComponentPropsWithoutRef } from "react";

const Origin = createContext("http://localhost:3420");
export function PortfolioOrigin({ value, children }: { value: string; children: React.ReactNode }) {
  return <Origin.Provider value={value}>{children}</Origin.Provider>;
}

export function PortfolioLink({ href, target, rel, ...props }: ComponentPropsWithoutRef<"a">) {
  const origin = useContext(Origin);
  let external = false;
  if (href) {
    try {
      const destination = new URL(href, origin);
      external = /^https?:$/.test(destination.protocol) && destination.origin !== new URL(origin).origin;
      if (destination.hostname === "mail.google.com" && destination.searchParams.has("to")) {
        const query = new URLSearchParams();
        for (const key of ["subject", "body", "cc", "bcc"]) {
          const value = destination.searchParams.get(key === "subject" ? "su" : key);
          if (value) query.set(key, value);
        }
        href = "mailto:" + destination.searchParams.get("to") + (query.size ? "?" + query.toString().replace(/\+/g, "%20") : "");
        external = false;
      }
    } catch {
      // Let the browser handle malformed or incomplete CMS links.
    }
  }
  const openInNewTab = target === "_blank" || external;
  return <a {...props} href={href} target={openInNewTab ? "_blank" : target} rel={openInNewTab ? rel || "noopener noreferrer" : rel} />;
}

