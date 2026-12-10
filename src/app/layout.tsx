import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000")
  ),
  title: "Global Halal Stock Screener | AAOIFI, DJIM & Shariah Screening",
  description:
    "Screen global, US, and Thai SET (.BK) equities for Shariah compliance using AAOIFI, DJIM, and Strict standards with Portfolio Scanner and Tathir purification.",
  keywords: [
    "Halal Stock Screener",
    "Shariah compliant stocks",
    "AAOIFI Standard 21",
    "DJIM Shariah screening",
    "Tathir purification calculator",
    "Halal portfolio scanner",
    "เช็กหุ้นฮาลาล",
    "หุ้นอเมริกาฮาลาล",
    "หุ้นไทยฮาลาล",
    "คัดกรองหุ้นฮะลาล",
    "Amana / AAOIFI",
    "فاحص الأسهم الحلال",
  ],
  openGraph: {
    title: "Global Halal Stock Screener",
    description:
      "AAOIFI • DJIM • Strict Shariah Screening + Portfolio Scanner for US, Global & Thai SET (.BK) equities.",
    type: "website",
    siteName: "Global Halal Stock Screener",
    locale: "en_US",
    alternateLocale: ["th_TH", "ar_SA"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Global Halal Stock Screener",
    description:
      "AAOIFI • DJIM • Strict Shariah Screening + Portfolio Scanner for US, Global & Thai SET (.BK) equities.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        {/* Tracks real page views and traffic on Vercel */}
        <Analytics />
      </body>
    </html>
  );
}
