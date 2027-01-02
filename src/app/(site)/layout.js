/* eslint-disable @next/next/no-css-tags, @next/next/no-page-custom-font */

import Script from "next/script";
import SiteShell from "@/components/site/SiteShell";

const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/+$/, "");

export const metadata = {
  title: "Western Consulting Firm",
  description: "Best Study Abroad Consultants in Bangladesh | Western Consulting Firm",
};

async function fetchJson(path) {
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function SiteLayout({ children }) {
  const [settings, menus] = await Promise.all([
    fetchJson("/api/site/settings"),
    fetchJson("/api/site/menus"),
  ]);
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&family=Roboto+Slab:wght@400;600;700&display=swap"
        rel="stylesheet"
      />
      <link rel="stylesheet" href="/css/tokens.css" />
      <link rel="stylesheet" href="/css/layout.css" />
      <link rel="stylesheet" href="/css/components.css" />
      <link rel="stylesheet" href="/css/animations.css" />
      <link rel="stylesheet" href="/css/responsive-fixes.css" />
      <SiteShell settings={settings} menus={menus}>{children}</SiteShell>
      <Script src="/js/main.js" strategy="afterInteractive" />
      <Script src="/js/sliders.js" strategy="afterInteractive" />
      <Script src="/js/form-capture.js" strategy="afterInteractive" />
    </>
  );
}
