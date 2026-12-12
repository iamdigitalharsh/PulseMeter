"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { Currency } from "@/lib/store";

const rates: Record<Currency, number> = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.3 };
const symbols: Record<Currency, string> = { USD: "$", EUR: "€", GBP: "£", INR: "₹" };

export default function PricingComparator({ currency }: { currency: Currency }) {
  const [prompts, setPrompts] = useState(500);
  const flat = 20 * rates[currency];
  const usage = prompts * 500 * 0.002 / 1000 * rates[currency];
  const saved = flat - usage;
  const format = (amount: number) => `${symbols[currency]}${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

  return (
    <section className="surface rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <div><div className="eyebrow mb-1">Pay for what you use</div><h2 className="text-base font-semibold">Flat plan vs. PulseMeter</h2></div>
        <div className="rounded-lg bg-mint/10 p-2 text-mint"><ArrowDownRight size={16} /></div>
      </div>
      <div className="mb-3 flex items-center justify-between text-xs">
        <label htmlFor="prompt-volume" className="text-slate-400">Monthly AI prompts</label>
        <span className="mono font-semibold text-white">{prompts.toLocaleString()}</span>
      </div>
      <input id="prompt-volume" type="range" min="10" max="5000" step="10" value={prompts} onChange={(event) => setPrompts(Number(event.target.value))} className="mb-4 h-1.5 w-full cursor-pointer accent-emerald-400" />
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line bg-[#0a111d] p-3">
          <div className="text-[9px] font-semibold tracking-wider text-slate-500">FLAT SUBSCRIPTION</div>
          <div className="mono mt-1.5 text-lg font-semibold text-slate-300">{format(flat)}<span className="text-[10px] font-normal text-slate-500"> / mo</span></div>
        </div>
        <div className="rounded-xl border border-mint/20 bg-mint/[.06] p-3">
          <div className="text-[9px] font-semibold tracking-wider text-mint/70">PULSEMETER EST.</div>
          <div className="mono mt-1.5 text-lg font-semibold text-mint">{format(usage)}<span className="text-[10px] font-normal text-slate-500"> / mo</span></div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-[#0a111d] px-3 py-2.5">
        <span className="text-[10px] text-slate-400">{saved >= 0 ? "Estimated monthly savings" : "More than flat plan"}</span>
        <span className={`flex items-center gap-1 font-mono text-xs font-semibold ${saved >= 0 ? "text-mint" : "text-amber-300"}`}><ArrowUpRight size={12} />{format(Math.abs(saved))}</span>
      </div>
    </section>
  );
}
