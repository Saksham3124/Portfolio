import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from '@vercel/analytics/next'
import { cookies } from "next/headers";
import { Providers } from "@/components/Providers";
import { getPortfolioData } from "@/lib/portfolioStorage";

export const dynamic = "force-dynamic";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Kumar Saksham | Product · Growth · Strategy · Analytics",
  description:
    "Portfolio of Kumar Saksham, working across product thinking, AI workflows, growth strategy, and business analytics to build practical, metric-driven solutions.",
  keywords: [
    "Kumar Saksham",
    "Product Management",
    "Growth Strategy",
    "AI Workflows",
    "Claude MCP",
    "Product Analytics",
    "Business Analytics",
    "Customer Analytics",
    "Prototyping",
    "PostgreSQL",
    "SQL",
    "Python",
    "Power BI",
    "Tableau",
    "BIT Mesra",
  ],
  authors: [{ name: "Kumar Saksham", url: "https://github.com/Saksham3124" }],
  openGraph: {
    title: "Kumar Saksham | Product · Growth · Strategy · Analytics",
    description:
      "Portfolio of Kumar Saksham, working across product thinking, AI workflows, growth strategy, and business analytics to build practical, metric-driven solutions.",
    url: "https://kumarsaksham.vercel.app",
    siteName: "Kumar Saksham Portfolio",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Kumar Saksham | Product · Growth · Strategy · Analytics",
    description:
      "Portfolio of Kumar Saksham, working across product thinking, AI workflows, growth strategy, and business analytics to build practical, metric-driven solutions.",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = cookies();
  const cookieVideo = cookieStore.get("portfolio_hero_video")?.value;
  const initialData = getPortfolioData();

  if (cookieVideo) {
    try {
      const decodedVideo = decodeURIComponent(cookieVideo);
      if (decodedVideo.startsWith("/") || decodedVideo.startsWith("http")) {
        initialData.personalInfo = {
          ...initialData.personalInfo,
          heroVideoUrl: decodedVideo,
        };
      }
    } catch {
      // Ignore decode error
    }
  }

  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="alternate icon" href="/favicon.ico" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if('scrollRestoration' in history){history.scrollRestoration='manual';}var r=['#about','#experience','#work','#projects','#education','#skills','#credentials','#contact','#highlights'];var h=(window.location.hash||'').toLowerCase();if(h&&r.indexOf(h)!==-1){history.replaceState(null,'',window.location.pathname);}window.scrollTo(0,0);})();`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-[#030304] text-[#fafafa] min-h-screen selection:bg-white/20 selection:text-white`}
      >
        <Providers initialData={initialData}>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
