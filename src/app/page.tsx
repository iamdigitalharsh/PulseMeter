"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, RotateCcw, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import type { Currency, Ledger, MeterEvent } from "@/lib/store";
import OnboardingModal from "@/components/OnboardingModal";
import AIWorkspace, { type Generation } from "@/components/AIWorkspace";
import LiveTelemetryPanel from "@/components/LiveTelemetryPanel";
import PricingComparator from "@/components/PricingComparator";

type AppState = {
  mode: "live" | "demo";
  active: boolean;
  ledger: Ledger;
};

const defaultEmail = "builder@globalstartup.io";

export default function Home() {
  const [state, setState] = useState<AppState | null>(null);
  const [currency, setCurrency] = useState<Currency>("USD");
  const [email, setEmail] = useState(defaultEmail);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  const fetchStatus = useCallback(async () => {
    const sessionId = new URLSearchParams(window.location.search).get("session_id");
    if (sessionId) {
      const checkout = await fetch(`/api/checkout?session_id=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
      if (checkout.ok) {
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
    const response = await fetch("/api/status", { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load billing status.");
    const status = (await response.json()) as AppState;
    try {
      const saved = localStorage.getItem("pulsemeter-state");
      if (saved) {
        const previous = JSON.parse(saved) as Partial<AppState>;
        if (previous.ledger?.customerId && previous.ledger.customerId.startsWith("cus_demo_")) {
          status.ledger.customerId = previous.ledger.customerId;
          status.ledger.subscriptionId = previous.ledger.subscriptionId ?? null;
          status.ledger.email = previous.ledger.email ?? defaultEmail;
          status.active = true;
        }
        if (previous.ledger?.events?.length) {
          const eventMap = new Map<string, MeterEvent>();
          [...previous.ledger.events, ...status.ledger.events].forEach((event) => eventMap.set(event.id, event));
          status.ledger.events = [...eventMap.values()].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 50);
          status.ledger.totalTokens = status.ledger.events.reduce((sum, event) => sum + event.tokens, 0);
        }
      }
    } catch {
      localStorage.removeItem("pulsemeter-state");
    }
    setEmail(status.ledger.email || defaultEmail);
    setState(status);
    const savedCurrency = localStorage.getItem("pulsemeter-currency");
    if (savedCurrency && ["USD", "EUR", "GBP", "INR"].includes(savedCurrency)) setCurrency(savedCurrency as Currency);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchStatus().catch((error: unknown) => setToast(error instanceof Error ? error.message : "Status unavailable."));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchStatus]);

  useEffect(() => {
    if (state) localStorage.setItem("pulsemeter-state", JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (toast) {
      const timeout = window.setTimeout(() => setToast(""), 3800);
      return () => window.clearTimeout(timeout);
    }
  }, [toast]);

  async function activate() {
    setBusy(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not activate billing.");
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      await fetchStatus();
      setToast("Metered plan activated. Your workspace is ready.");
    } catch (reason) {
      setToast(reason instanceof Error ? reason.message : "Activation failed.");
    } finally {
      setBusy(false);
    }
  }

  function onGenerated(generation: Generation) {
    setState((current) => {
      if (!current) return current;
      const events = [generation.meterEvent, ...current.ledger.events].slice(0, 50);
      return {
        ...current,
        ledger: {
          ...current.ledger,
          events,
          totalTokens: current.ledger.totalTokens + generation.usage.total_tokens,
        },
      };
    });
    setToast(`${generation.usage.total_tokens.toLocaleString()} tokens metered · ${generation.meterEvent.id}`);
  }

  async function resetDemo() {
    localStorage.removeItem("pulsemeter-state");
    await fetch("/api/reset", { method: "POST" });
    await fetchStatus();
    setToast("Demo data reset.");
  }

  if (!state) return <main className="flex min-h-screen items-center justify-center text-sm text-slate-500"><Activity className="mr-2 animate-pulse text-mint" size={18} /> Connecting to usage ledger…</main>;

  return (
    <main className="min-h-screen">
      <Header mode={state.mode} currency={currency} onCurrencyChange={(value) => { setCurrency(value); localStorage.setItem("pulsemeter-currency", value); }} />
      <div className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold tracking-[.18em] text-mint"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" /> COMMAND CENTER</div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Usage, <span className="text-slate-500">in real time.</span></h1>
            <p className="mt-2 text-xs text-slate-500">AI metering, global pricing, and billing telemetry in one place.</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-line bg-[#0d1421] px-3 py-2">
            <span className={`h-2 w-2 rounded-full ${state.active ? "bg-mint" : "bg-slate-600"}`} />
            <span className="text-[10px] text-slate-400">{state.active ? "Metered account" : "Plan not active"}</span>
            <span className="mono ml-1 max-w-[140px] truncate text-[10px] text-slate-300">{state.ledger.customerId ?? "—"}</span>
          </div>
        </div>

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,.85fr)]">
          <div className="space-y-4">
            {!state.active && <OnboardingModal currency={currency} email={email} onEmailChange={setEmail} onActivate={activate} busy={busy} />}
            <AIWorkspace active={state.active} customerId={state.ledger.customerId} currency={currency} onGenerated={onGenerated} />
            <PricingComparator currency={currency} />
          </div>
          <aside className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="surface rounded-xl p-4"><div className="eyebrow">Tokens metered</div><div className="mono mt-2 text-xl font-semibold">{state.ledger.totalTokens.toLocaleString()}</div><div className="mt-1 text-[9px] text-slate-500">session ledger</div></div>
              <div className="surface rounded-xl p-4"><div className="eyebrow">Meter events</div><div className="mono mt-2 text-xl font-semibold">{state.ledger.events.length}</div><div className="mt-1 text-[9px] text-slate-500">Stripe-compatible</div></div>
            </div>
            <LiveTelemetryPanel events={state.ledger.events} totalTokens={state.ledger.totalTokens} currency={currency} customerId={state.ledger.customerId} mode={state.mode} />
          </aside>
        </div>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/70 bg-[#0c1320] px-4 py-3">
          <div className="flex items-center gap-2 text-[10px] text-slate-500"><Sparkles size={13} className="text-indigo-300" /> Demo ledger is local-first; reset between judge pitches.</div>
          <button onClick={resetDemo} className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[10px] font-medium text-slate-400 transition hover:border-rose-400/40 hover:text-rose-300"><RotateCcw size={12} /> Reset demo data</button>
        </footer>
      </div>
      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-mint/20 bg-[#11251f] px-4 py-3 text-xs font-medium text-mint shadow-xl">{toast}</div>}
    </main>
  );
}
