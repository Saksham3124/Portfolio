"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const publicPages = new Set([
  "/", "/about", "/work", "/projects", "/contact", "/experience",
  "/skills", "/education", "/credentials", "/resume",
]);

export function filterPortfolioEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  if (event.type !== "pageview") return null;

  const url = new URL(event.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const project = /^\/projects\/[a-z0-9][a-z0-9_-]{0,119}$/.test(path);
  if (!publicPages.has(path) && !project) return null;

  // Page views need only the public URL, never form data, query strings or fragments.
  url.search = "";
  url.hash = "";
  url.username = "";
  url.password = "";
  url.pathname = path;
  return { ...event, url: url.href };
}

export function PortfolioAnalytics() {
  return <Analytics beforeSend={filterPortfolioEvent} />;
}
