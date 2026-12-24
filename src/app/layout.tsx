import type { Metadata } from "next";
import { Aref_Ruqaa, Cairo, Sedgwick_Ave_Display, Space_Grotesk, Space_Mono } from "next/font/google";
import { LANG_INIT_SCRIPT } from "@/lib/lang-init";
import { SiteShell } from "@/components/layout/SiteShell";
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

export const metadata: Metadata = {
  title: {
    default: "NFR — Streetwear",
    template: "%s · NFR",
  },
  description:
    "Shadow-driven streetwear for a higher instinct. Hoodies and sweatpants built to dominate.",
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
      </head>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
