import type { Metadata } from "next";
import { Archivo, Cairo, Inter } from "next/font/google";
import { LANG_INIT_SCRIPT } from "@/lib/lang-init";
import { SiteShell } from "@/components/layout/SiteShell";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Arabic fallback font — only applied under [dir="rtl"], so English type is unchanged.
const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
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
      className={`${archivo.variable} ${inter.variable} ${cairo.variable} h-full antialiased`}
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
