"use client";

import ShariahGuideModal from "@/components/ShariahGuideModal";
import { useAppContext } from "@/context/AppContext";

// Dedicated Shariah Guide route: /shariah-guide
export default function ShariahGuidePage() {
  const { locale } = useAppContext();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <ShariahGuideModal locale={locale} mode="page" />
    </main>
  );
}
