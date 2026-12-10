"use client";

import ZakatCalculatorModal from "@/components/ZakatCalculatorModal";
import { useAppContext } from "@/context/AppContext";

// Dedicated Zakat Calculator route: /zakat
export default function ZakatPage() {
  const {
    locale,
    portfolioHoldings,
    zakatSyncPayload,
    clearZakatSyncPayload,
  } = useAppContext();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <ZakatCalculatorModal
        locale={locale}
        portfolioHoldings={portfolioHoldings}
        zakatSyncPayload={zakatSyncPayload}
        onConsumeZakatSync={clearZakatSyncPayload}
        mode="page"
      />
    </main>
  );
}
