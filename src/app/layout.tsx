import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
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
  title: "Mizan Invest — Global Halal Stock Screener & Zakat Calculator",
  description:
    "Mizan Invest: คัดกรองหุ้นฮาลาล (US, Global & Thai SET .BK) ตามมาตรฐาน AAOIFI, DJIM, Strict พร้อมระบบสแกนพอร์ตและคำนวณซะกาต (Shariah Zakat Calculator & Tathir Purification).",
  keywords: [
    "Mizan Invest",
    "คัดกรองหุ้นฮาลาล",
    "คำนวณซะกาต",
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
    "فاحص الأسهم الحلال",
  ],
  openGraph: {
    title: "Mizan Invest — Global Halal Stock Screener & Zakat Calculator",
    description:
      "Mizan Invest — คัดกรองหุ้นฮาลาล (AAOIFI • DJIM • Strict) และคำนวณซะกาตสำหรับหุ้นสหรัฐฯ หุ้นทั่วโลก และหุ้นไทย (.BK)",
    type: "website",
    siteName: "Mizan Invest",
    locale: "en_US",
    alternateLocale: ["th_TH", "ar_SA"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mizan Invest — Global Halal Stock Screener & Zakat Calculator",
    description:
      "Mizan Invest — คัดกรองหุ้นฮาลาล (AAOIFI • DJIM • Strict) และคำนวณซะกาตสำหรับหุ้นสหรัฐฯ หุ้นทั่วโลก และหุ้นไทย (.BK)",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">
        <AppProvider>
          <Suspense fallback={<div className="h-14 border-b border-slate-800 bg-slate-950" />}>
            <Navbar />
          </Suspense>
          <div className="flex-1">{children}</div>
        </AppProvider>
        {/* Tracks real page views and traffic on Vercel */}
        <Analytics />
      </body>
    </html>
  );
}
