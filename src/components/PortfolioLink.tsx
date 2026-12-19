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
    const trimmed = href.trim();
    href = trimmed;
    if (!/^(mailto:|tel:)/i.test(trimmed)) {
      try {
        const destination = new URL(trimmed, origin);
        external = /^https?:$/.test(destination.protocol) && destination.origin !== new URL(origin).origin;
      } catch {
        // Let the browser handle malformed or incomplete CMS links.
      }
    }
  }
  const openInNewTab = target === "_blank" || external;
  return <a {...props} href={href} target={openInNewTab ? "_blank" : target} rel={openInNewTab ? rel || "noopener noreferrer" : rel} />;
}

