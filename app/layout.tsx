import type { Metadata, Viewport } from "next";
import {
  Space_Grotesk,
  Archivo,
  Fraunces,
  IBM_Plex_Mono,
} from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import "./paper.css";
import PaperShell from "@/components/PaperShell";
import Contacts from "@/components/home/Contacts";
import SplashScreen from "@/components/SplashScreen";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

// Homepage display face: section headings, monogram, italic accents.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// Homepage label face: tags, years, tab text, nav, buttons.
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

// Satoshi is not on Google Fonts; woff2 files come from Fontshare.
const satoshi = localFont({
  variable: "--font-satoshi",
  display: "swap",
  src: [
    {
      path: "../public/fonts/Satoshi-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Satoshi-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
});

export const viewport: Viewport = {
  // the site renders light only; no prefers-color-scheme variant
  themeColor: "#fafafa",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://bramchandra.vercel.app"
  ),
  title: {
    default: "Bram Raiskay Chandra — AI Engineer",
    template: "%s — Bram Raiskay Chandra",
  },
  description:
    "AI Engineer in Bali, Indonesia — LLM systems on Gemini, deep learning, computer vision, and full-stack development.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      // The inline script below stamps data-splash on <html> before hydration,
      // which React would otherwise report as a mismatch on this element.
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${archivo.variable} ${fraunces.variable} ${plexMono.variable} ${satoshi.variable} h-full antialiased`}
    >
      <head>
        {/* Runs before hydration: decides whether this load gets the splash at
         * all, so a repeat view never flashes it. It writes a data attribute
         * rather than a class, since React renders <html className> and
         * rewriting that before hydration is a mismatch (hence the
         * suppressHydrationWarning above). next/script rather than a raw
         * <script>, which React 19 warns about inside the tree. */}
        <Script id="splash-skip" strategy="beforeInteractive">
          {`try{var d=document.documentElement;var skip=location.pathname.indexOf("/admin")===0||matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("splash-seen");if(skip){d.setAttribute("data-splash","skip")}else{sessionStorage.setItem("splash-seen","1")}}catch(e){document.documentElement.setAttribute("data-splash","skip")}`}
        </Script>
        {/* With JS off nothing can ever lift the cover, so never show it. */}
        <noscript>
          <style>{`.splash{display:none}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SplashScreen />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          Skip to content
        </a>
        <PaperShell footer={<Contacts />}>{children}</PaperShell>
      </body>
    </html>
  );
}
