"use client";

import { Check, Copy, ExternalLink, FileDown, ReceiptText, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { Currency, MeterEvent } from "@/lib/store";
import { regions } from "@/components/Header";

function money(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: currency === "INR" ? 2 : 4 }).format(amount);
}

export default function LiveTelemetryPanel({
  events,
  totalTokens,
  currency,
  customerId,
  mode,
}: {
  events: MeterEvent[];
  totalTokens: number;
  currency: Currency;
  customerId: string | null;
  mode: "live" | "demo";
}) {
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalBusy, setPortalBusy] = useState(false);
  const [portalError, setPortalError] = useState("");
  const [copied, setCopied] = useState(false);
  const region = regions.find((item) => item.currency === currency) ?? regions[0];
  const usdSubtotal = (totalTokens / 1000) * 0.002;
  const multiplier: Record<Currency, number> = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.3 };
  const subtotal = usdSubtotal * multiplier[currency];
  const tax = subtotal * region.tax;
  const total = subtotal + tax;
  const json = useMemo(() => JSON.stringify(events.slice(0, 3).map((event) => ({
    event_name: event.event_name,
    payload: { value: String(event.tokens), stripe_customer_id: event.customer_id },
    timestamp: event.timestamp,
    status: event.status,
  })), null, 2), [events]);

  async function copyPayload() {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  async function openPortal() {
    setPortalBusy(true);
    setPortalError("");
    try {
      const response = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not open billing portal.");
      if (data.url) window.open(data.url, "_blank", "noopener,noreferrer");
      else setPortalOpen(true);
    } catch (reason) {
      setPortalError(reason instanceof Error ? reason.message : "Could not open billing portal.");
    } finally {
      setPortalBusy(false);
    }
  }

  return (
    <>
      <section className="surface rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div><div className="eyebrow mb-1">Live invoice preview</div><h2 className="text-base font-semibold">Usage to date</h2></div>
          <ReceiptText size={17} className="text-slate-500" />
        </div>
        <div className="rounded-xl border border-line bg-[#0a111d] p-4">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs text-slate-400">Total tokens</span><span className="mono text-sm font-semibold">{totalTokens.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between py-2 text-xs text-slate-400"><span>Usage subtotal</span><span className="mono text-slate-200">{money(subtotal, currency)}</span></div>
          <div className="flex items-center justify-between py-2 text-xs text-slate-400"><span>{region.tax ? `Estimated tax (${region.tax * 100}%)` : "Estimated tax"}</span><span className="mono text-slate-200">{money(tax, currency)}</span></div>
          <div className="my-2 border-t border-dashed border-line" />
          <div className="flex items-end justify-between"><span className="text-xs font-medium text-slate-300">Accrued total</span><span className="mono text-2xl font-semibold tracking-tight text-mint">{money(total, currency)}</span></div>
          <div className="mt-2 text-right text-[9px] text-slate-600">Estimate · exchange rates for demo display</div>
        </div>
        <button onClick={openPortal} disabled={!customerId || portalBusy} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-white/[.03] px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white disabled:opacity-50">
          {portalBusy ? "Opening portal…" : "Open Stripe Customer Portal"} {!portalBusy && <ExternalLink size={13} />}
        </button>
        {portalError && <p className="mt-2 text-xs text-rose-300">{portalError}</p>}
      </section>

      <section className="surface rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div><div className="eyebrow mb-1">Stripe meter</div><h2 className="text-base font-semibold">Event stream <span className="ml-1 text-xs font-normal text-slate-500">({events.length})</span></h2></div>
          <button onClick={copyPayload} className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[10px] font-medium text-slate-400 hover:text-white">{copied ? <Check size={12} /> : <Copy size={12} />}{copied ? "Copied" : "Copy JSON"}</button>
        </div>
        <div className="max-h-[245px] space-y-2 overflow-auto">
          {events.length === 0 && <p className="py-6 text-center text-xs text-slate-500">Run a workflow to create your first meter event.</p>}
          {events.map((event) => (
            <div key={event.id} className="rounded-lg border border-line/80 bg-[#0a111d] px-3 py-2.5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="mono truncate text-[10px] text-indigo-300">{event.id}</span>
                <span className="flex shrink-0 items-center gap-1 text-[9px] text-emerald-300"><span className="h-1 w-1 rounded-full bg-emerald-400" />{event.status === "accepted" ? "ACCEPTED" : "200 OK"}</span>
              </div>
              <div className="flex justify-between gap-2 text-[9px] text-slate-500">
                <span>{event.presetType ?? event.event_name}</span>
                <span className="mono text-slate-400">{event.tokens.toLocaleString()} tokens · {event.latency_ms}ms</span>
              </div>
              <div className="mt-1 truncate font-mono text-[8px] text-slate-600">customer_id: {event.customer_id} · {new Date(event.timestamp).toLocaleTimeString()}</div>
            </div>
          ))}
        </div>
      </section>

      {portalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="portal-title">
          <div className="surface w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div><div className="eyebrow mb-1">PulseMeter · Billing</div><h2 id="portal-title" className="text-xl font-semibold">Your billing portal</h2></div>
              <button onClick={() => setPortalOpen(false)} aria-label="Close portal" className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={17} /></button>
            </div>
            <div className="mb-4 rounded-xl border border-line bg-[#0a111d] p-4">
              <div className="flex justify-between text-xs"><span className="text-slate-400">Metered AI usage</span><span className="mono">{money(subtotal, currency)}</span></div>
              <div className="mt-3 flex justify-between text-xs"><span className="text-slate-400">Estimated tax</span><span className="mono">{money(tax, currency)}</span></div>
              <div className="mt-3 border-t border-line pt-3"><div className="flex justify-between text-sm font-semibold"><span>Current balance</span><span className="mono text-mint">{money(total, currency)}</span></div></div>
            </div>
            <div className="mb-5 flex items-center justify-between rounded-xl border border-line px-4 py-3 text-xs"><span className="text-slate-400">Payment method</span><span className="mono">VISA ···· 4242</span></div>
            <button onClick={() => window.print()} className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-3 text-xs font-bold text-white hover:bg-indigo-400"><FileDown size={14} /> Download invoice preview</button>
            <p className="mt-3 text-center text-[9px] text-slate-600">{mode === "demo" ? "Simulated Stripe sandbox portal" : "Stripe billing portal"}</p>
          </div>
        </div>
      )}
    </>
  );
}
