import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, Cairo, Sedgwick_Ave_Display, Space_Grotesk, Space_Mono } from "next/font/google";
import { LANG_INIT_SCRIPT } from "@/lib/lang-init";
import { SiteShell } from "@/components/layout/SiteShell";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  CORE_KEYWORDS,
  DEFAULT_OG_IMAGE,
  organizationJsonLd,
  SITE_NAME,
  SITE_URL,
  websiteJsonLd,
} from "@/lib/seo";
import "./globals.css";

// Display: hand-drawn street-tag lettering that echoes the spray-paint NFR logo.
const sedgwick = Sedgwick_Ave_Display({
  variable: "--font-sedgwick",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// UI / body: sharp modern streetwear grotesque.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

// Technical labels, prices, SKUs and tracking numbers.
const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

// Arabic — only applied under [dir="rtl"], so English type is unchanged.
const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
  preload: false,
});

// Arabic display: bold calligraphic brush style for RTL headings.
const arefRuqaa = Aref_Ruqaa({
  variable: "--font-aref-ruqaa",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "NFR Wear — Egyptian Heavyweight Streetwear | نفر وير",
    template: "%s · NFR Wear",
  },
  description:
    "NFR Wear — Egyptian black-and-white heavyweight streetwear. Shop heavyweight double zip-up hoodies, crewnecks, baggy balloon sweatpants & mix-and-match bundles with Egypt-wide shipping and cash on delivery. نفر وير للملابس الستريت وير المصرية.",
  keywords: CORE_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "fashion",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    alternateLocale: ["ar_EG"],
    url: SITE_URL,
    title: "NFR Wear — Egyptian Heavyweight Streetwear | نفر وير",
    description:
      "Heavyweight hoodies, double zip-up hoodies, crewnecks, baggy balloon sweatpants & mix-and-match bundles built in Egypt. Cash on delivery available across Egypt.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "NFR Wear — Egyptian Heavyweight Streetwear | نفر وير",
    description:
      "Heavyweight hoodies, double zip-up hoodies, crewnecks, baggy balloon sweatpants & mix-and-match bundles built in Egypt.",
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${sedgwick.variable} ${spaceGrotesk.variable} ${spaceMono.variable} ${cairo.variable} ${arefRuqaa.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_INIT_SCRIPT }} />
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      </head>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
