"use client";

import { ArrowUpRight, Check, Clipboard, FileCode2, FileText, Globe2, LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export type PresetType = "contract" | "security" | "localization" | "custom";
export type Generation = {
  output: string;
  usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
  meterEvent: {
    id: string;
    event_name: string;
    customer_id: string;
    tokens: number;
    timestamp: string;
    latency_ms: number;
    status: string;
    presetType?: string;
  };
};

const presets: { id: PresetType; title: string; Icon: typeof FileText; prompt: string }[] = [
  {
    id: "contract",
    title: "Contract risk auditor",
    Icon: FileText,
    prompt: "Review this SaaS vendor indemnity clause and flag the commercial and legal risks, with specific negotiation language:\n\nCustomer shall indemnify, defend, and hold harmless Vendor and its affiliates from any and all claims, damages, liabilities, costs, and expenses arising out of Customer's use of the Services. This obligation is unlimited, survives termination, and applies regardless of fault. Vendor may control the defense and settle any claim at its sole discretion.",
  },
  {
    id: "security",
    title: "PR security reviewer",
    Icon: FileCode2,
    prompt: "Review this API route for security bugs and provide safe remediation guidance:\n\nexport async function GET(req) {\n  const email = new URL(req.url).searchParams.get('email');\n  const db = connect('postgres://admin:Summer2025!@db.internal/prod');\n  const user = await db.query(`SELECT * FROM users WHERE email = '${email}'`);\n  return Response.json(user.rows[0]);\n}",
  },
  {
    id: "localization",
    title: "Launch copy localizer",
    Icon: Globe2,
    prompt: "Localize this B2B product pitch for the United States, European Union, and APAC. Adapt tone and emphasize region-specific value without making unsupported claims:\n\nPulseMeter helps AI teams stop paying flat monthly fees for capacity they don't use. Track every token in real time, bill only for actual consumption, and launch internationally with localized currency and tax-aware billing.",
  },
];

export default function AIWorkspace({
  active,
  customerId,
  currency,
  onGenerated,
}: {
  active: boolean;
  customerId: string | null;
  currency: string;
  onGenerated: (generation: Generation) => void;
}) {
  const [preset, setPreset] = useState<PresetType>("contract");
  const [prompt, setPrompt] = useState(presets[0].prompt);
  const [result, setResult] = useState<Generation | null>(null);
  const [streamCount, setStreamCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!result || streamCount >= result.output.length) return;
    const timer = window.setInterval(() => {
      setStreamCount((count) => Math.min(count + 18, result.output.length));
    }, 16);
    return () => window.clearInterval(timer);
  }, [result, streamCount]);

  async function runPrompt() {
    if (!active || loading || !prompt.trim()) return;
    setLoading(true);
    setError("");
    setStreamCount(0);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, presetType: preset, customerId, currency }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Generation failed.");
      setResult(data as Generation);
      onGenerated(data as Generation);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Generation failed.");
    } finally {
      setLoading(false);
    }
  }

  async function copyResult() {
    if (result) await navigator.clipboard.writeText(result.output);
  }

  return (
    <section className="surface overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <div className="eyebrow mb-1">AI Studio</div>
          <h2 className="text-base font-semibold">Turn work into metered usage</h2>
        </div>
        <div className="rounded-lg border border-line bg-[#0a111d] p-2 text-mint"><Sparkles size={16} /></div>
      </div>
      <div className="p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          {presets.map(({ id, title, Icon }) => (
            <button key={id} onClick={() => { setPreset(id); setPrompt(presets.find((item) => item.id === id)?.prompt ?? ""); setResult(null); setStreamCount(0); }} className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[10px] font-semibold transition ${preset === id ? "border-mint/40 bg-mint/10 text-mint" : "border-line bg-[#0a111d] text-slate-400 hover:text-white"}`}>
              <Icon size={13} />{title}
            </button>
          ))}
        </div>
        <textarea value={prompt} onChange={(event) => { setPrompt(event.target.value); setPreset("custom"); }} rows={5} maxLength={12000} disabled={!active} className="w-full resize-y rounded-xl border border-line bg-[#0a111d] p-3.5 font-mono text-[11px] leading-5 text-slate-300 outline-none transition focus:border-mint/50 disabled:opacity-50" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[10px] text-slate-500">{active ? "gpt-4o-mini · usage metered on completion" : "Activate your plan to unlock the AI workspace"}</span>
          <button onClick={runPrompt} disabled={!active || loading || !prompt.trim()} className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40">
            {loading ? <LoaderCircle size={14} className="animate-spin" /> : <ArrowUpRight size={14} />}
            {loading ? "Generating…" : "Run workflow"}
          </button>
        </div>
        {error && <p role="alert" className="mt-3 text-xs text-rose-300">{error}</p>}
        {result && (
          <div className="mt-5 rounded-xl border border-line bg-[#0a111d]">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-mint">{streamCount < result.output.length ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />}{streamCount < result.output.length ? "Streaming response…" : "Workflow complete"}</div>
              <button onClick={copyResult} aria-label="Copy response" className="rounded-md p-1.5 text-slate-500 hover:bg-white/5 hover:text-white"><Clipboard size={14} /></button>
            </div>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap px-4 py-4 font-sans text-xs leading-5 text-slate-300">{result.output.slice(0, streamCount)}{streamCount < result.output.length && <span className="ml-0.5 animate-pulse text-mint">▍</span>}</pre>
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 font-mono text-[9px] text-slate-500">
              <span>IN {result.usage.prompt_tokens.toLocaleString()}</span>
              <span>OUT {result.usage.completion_tokens.toLocaleString()}</span>
              <span className="text-mint">{result.usage.total_tokens.toLocaleString()} TOKENS</span>
              <span className="ml-auto truncate">METER {result.meterEvent.id}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
