"use client";

import { ArrowUpRight, Check, LoaderCircle, ShieldCheck, X } from "lucide-react";
import type { Currency } from "@/lib/store";

const conversion: Record<Currency, number> = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.3 };

export default function OnboardingModal({
  currency,
  email,
  onEmailChange,
  onActivate,
  busy,
  onClose,
}: {
  currency: Currency;
  email: string;
  onEmailChange: (email: string) => void;
  onActivate: () => void;
  busy: boolean;
  onClose?: () => void;
}) {
  const localizedRate = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "INR" ? 3 : 4,
  }).format(0.002 * conversion[currency]);

  return (
    <div className="surface relative rounded-2xl p-5 md:p-6">
      {onClose && (
        <button aria-label="Close onboarding" onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-white">
          <X size={16} />
        </button>
      )}
      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-xl border border-mint/20 bg-mint/10 p-2.5 text-mint"><ShieldCheck size={19} /></div>
        <div>
          <div className="eyebrow mb-1">Metered plan</div>
          <h2 className="text-lg font-semibold">Start with zero commitment</h2>
          <p className="mt-1 text-xs leading-5 text-slate-400">Activate your usage ledger. No upfront charge, no monthly minimum.</p>
        </div>
      </div>
      <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl border border-line bg-[#0a111d] p-3 text-center">
        <div><div className="mono text-sm font-semibold text-white">{new Intl.NumberFormat(undefined, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(0)}</div><div className="mt-1 text-[9px] text-slate-500">DUE TODAY</div></div>
        <div className="border-x border-line"><div className="mono text-sm font-semibold text-mint">{localizedRate}</div><div className="mt-1 text-[9px] text-slate-500">PER 1K TOKENS</div></div>
        <div><div className="mono text-sm font-semibold text-white">Auto</div><div className="mt-1 text-[9px] text-slate-500">TAX ENABLED</div></div>
      </div>
      <label className="mb-2 block text-[11px] font-medium text-slate-400">Work email</label>
      <input
        type="email"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        placeholder="you@company.com"
        className="mb-3 w-full rounded-xl border border-line bg-[#0a111d] px-3.5 py-3 text-sm text-white outline-none transition focus:border-mint/60"
      />
      <button onClick={onActivate} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-mint px-4 py-3 text-sm font-bold text-ink transition hover:bg-[#70f0c2] disabled:cursor-wait disabled:opacity-70">
        {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />}
        {busy ? "Authorizing…" : "Start Metered Subscription"}
        {!busy && <ArrowUpRight size={15} />}
      </button>
      <p className="mt-3 text-center text-[10px] leading-4 text-slate-500">Secure checkout · Stripe Tax enabled · Cancel anytime</p>
    </div>
  );
}
