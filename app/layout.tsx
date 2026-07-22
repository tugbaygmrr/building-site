import type { Metadata, Viewport } from "next";
import { Archivo, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

import SmoothScroll from "@/components/layout/SmoothScroll";
import RouteTransition from "@/components/layout/RouteTransition";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CustomCursor from "@/components/ui/CustomCursor";

/* Display: wide, architectural grotesque. Body: neutral. Mono: labels. */
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-archivo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const SITE_URL = "https://eleva.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ELEVA — Yaşamı Yükselten Yapılar",
    template: "%s — ELEVA",
  },
  description:
    "ELEVA; lüks konut, rezidans, villa ve karma yaşam projeleri geliştiren İstanbul merkezli bir yapı ve gayrimenkul geliştirme stüdyosu. Işık, denge ve insan deneyimi etrafında şekillenen çağdaş mekânlar.",
  keywords: [
    "ELEVA",
    "lüks konut",
    "rezidans",
    "villa projeleri",
    "karma yaşam projesi",
    "mimari",
    "gayrimenkul geliştirme",
    "İstanbul",
  ],
  authors: [{ name: "ELEVA" }],
  creator: "ELEVA",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: SITE_URL,
    siteName: "ELEVA",
    title: "ELEVA — Yaşamı Yükselten Yapılar",
    description:
      "Işık, denge ve insan deneyimi etrafında şekillenen çağdaş yaşam alanları. Yaşamı yükselten yapılar.",
    images: [
      {
        url: "/images/hero-poster.jpg",
        width: 1600,
        height: 892,
        alt: "ELEVA Rezidansları",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ELEVA — Yaşamı Yükselten Yapılar",
    description:
      "Işık, denge ve insan deneyimi etrafında şekillenen çağdaş yaşam alanları.",
    images: ["/images/hero-poster.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F1EC" },
    { media: "(prefers-color-scheme: dark)", color: "#1D1D1B" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Organization schema — helps the brand resolve as an entity in search. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ELEVA",
  url: SITE_URL,
  slogan: "Yaşamı Yükselten Yapılar.",
  description:
    "Lüks konut, rezidans, villa ve karma yaşam projeleri geliştiren mimari ve yapı stüdyosu.",
  foundingDate: "2011",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Meşrutiyet Cd. 71",
    addressLocality: "Beyoğlu",
    addressRegion: "İstanbul",
    addressCountry: "TR",
  },
  email: "studio@eleva.com",
  telephone: "+90 212 373 40 18",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="tr"
      className={`${archivo.variable} ${inter.variable} ${plexMono.variable}`}
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          // Static, author-controlled object — no user input reaches this.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-bone"
        >
          İçeriğe geç
        </a>

        <SmoothScroll>
          <RouteTransition />
          <CustomCursor />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
