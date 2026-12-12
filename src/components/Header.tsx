"use client";

import { Activity, ChevronDown, Globe2, Zap } from "lucide-react";
import type { Currency } from "@/lib/store";

const regions: { currency: Currency; label: string; flag: string; tax: number }[] = [
  { currency: "USD", label: "United States", flag: "🇺🇸", tax: 0 },
  { currency: "EUR", label: "European Union", flag: "🇪🇺", tax: 0.2 },
  { currency: "GBP", label: "United Kingdom", flag: "🇬🇧", tax: 0.2 },
  { currency: "INR", label: "India", flag: "🇮🇳", tax: 0.18 },
];

export { regions };

export default function Header({
  mode,
  currency,
  onCurrencyChange,
}: {
  mode: "live" | "demo";
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-8">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint text-ink">
          <Activity size={20} strokeWidth={2.8} />
        </div>
        <div>
          <div className="text-[17px] font-bold tracking-tight">Pulse<span className="text-mint">Meter</span></div>
          <div className="eyebrow !text-[9px] !tracking-[.2em]">Usage infrastructure</div>
        </div>
        <span className={`ml-2 hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold tracking-wider sm:flex ${mode === "live" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-amber-500/30 bg-amber-500/10 text-amber-300"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${mode === "live" ? "bg-emerald-400" : "bg-amber-400"}`} />
          {mode === "live" ? "LIVE STRIPE SANDBOX" : "DEMO SANDBOX MODE"}
        </span>
      </div>
      <label className="flex items-center gap-2 rounded-xl border border-line bg-[#0c1421] px-3 py-2 text-sm">
        <Globe2 size={15} className="text-mint" />
        <select
          aria-label="Buyer region and currency"
          value={currency}
          onChange={(event) => onCurrencyChange(event.target.value as Currency)}
          className="max-w-[200px] cursor-pointer appearance-none bg-transparent text-xs font-medium text-slate-200 outline-none"
        >
          {regions.map((region) => (
            <option key={region.currency} value={region.currency} className="bg-panel">
              {region.flag} {region.label} ({region.currency}{region.tax ? ` + ${region.tax * 100}% tax` : ""})
            </option>
          ))}
        </select>
        <ChevronDown size={13} className="text-slate-500" />
        <Zap size={14} className="ml-1 text-amber-300" />
      </label>
    </header>
  );
}
