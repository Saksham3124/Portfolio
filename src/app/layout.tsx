import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PortfolioOrigin } from "@/components/PortfolioLink";
import { PortfolioAnalytics } from "@/components/PortfolioAnalytics";
import { Providers } from "@/components/Providers";
import {published} from "@/server/store"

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

export async function generateMetadata():Promise<Metadata>{
 const {seo:s}=await published()
 const icons = !s.favicon || s.favicon === '/favicon.svg' || s.favicon === '/icon.svg'
   ? {
       icon: [
         { url: '/favicon.svg?ks=2', type: 'image/svg+xml', sizes: 'any' },
         { url: '/favicon.ico?ks=2', sizes: '32x32', type: 'image/x-icon' },
       ],
       shortcut: '/favicon.svg?ks=2',
       apple: '/apple-touch-icon.png?ks=2',
     }
   : { icon: s.favicon, apple: '/apple-touch-icon.png?ks=2' }
 const share={title:s.shareTitle||s.title,description:s.shareDescription||s.description,images:[{url:s.image||"/social-preview.png",width:1200,height:630}]}
 return {metadataBase:new URL(process.env.SITE_URL||'http://localhost:3420'),title:s.title,description:s.description,openGraph:{...share,siteName:s.siteName,type:'website'},twitter:{...share,card:'summary'},manifest:"/manifest.webmanifest",alternates:{canonical:"/"},icons}
}
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialData=await published(),portrait=initialData.hero.portrait.src
  return (
    <html suppressHydrationWarning lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preload" as="image" href={portrait} imageSrcSet={portrait==="/images/personal/hoodie1086.webp"?"/images/personal/hoodie600.webp 600w, /images/personal/hoodie1086.webp 1086w":undefined} imageSizes="(max-width:600px) 95vw, 72vh"/>
        {initialData.motion.greeting&&<script
          dangerouslySetInnerHTML={{
            __html: `(function(){
 if(location.pathname!=="/"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 var q=/^(localhost|127[.]0[.]0[.]1|\\[::1\\])$/.test(location.hostname)?new URLSearchParams(location.search).get("intro"):null;
 if(q==="skip")return;
 try{if(q!=="replay"&&sessionStorage.ksOpening)return;sessionStorage.ksOpening="seen"}catch{}
 var root=document.documentElement;
 root.setAttribute("data-opening","");
 function end(e){if(e&&e.type==="keydown"&&e.key!=="Escape")return;
 root.removeAttribute("data-opening");
 window.removeEventListener("keydown",end);window.removeEventListener("pointerdown",end);window.removeEventListener("animationend",finish)}
 function finish(e){if(e.animationName==="curtain")end()}
 window.addEventListener("pointerdown",end);window.addEventListener("keydown",end);window.addEventListener("animationend",finish);setTimeout(end,4200)
 })();`,          }}
        />}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-[#030304] text-[#fafafa] min-h-screen`}
      >
        <PortfolioOrigin value={new URL(process.env.SITE_URL || "http://localhost:3420").origin}><Providers initialData={initialData}>{children}</Providers></PortfolioOrigin>
        {process.env.VERCEL_ENV === "production" && <PortfolioAnalytics />}
        
      </body>
    </html>
  );
}

