import { NextRequest, NextResponse } from "next/server";
import { generateResponse } from "@/lib/openai";
import { addMeterEvent, getLedger } from "@/lib/store";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    prompt?: string;
    presetType?: string;
    customerId?: string;
    currency?: string;
  };
  const prompt = body.prompt?.trim();
  if (!prompt) return NextResponse.json({ error: "Prompt cannot be empty." }, { status: 400 });
  if (prompt.length > 12000) return NextResponse.json({ error: "Prompt is too long." }, { status: 400 });

  const ledger = getLedger();
  const customerId = body.customerId || ledger.customerId;
  if (!customerId) return NextResponse.json({ error: "Activate a metered plan first." }, { status: 409 });

  const started = Date.now();
  const presetType = body.presetType || "custom";
  const result = await generateResponse(prompt, presetType);
  const totalTokens = result.promptTokens + result.completionTokens;
  const timestamp = new Date();
  let eventId = `mtr_evt_${Math.random().toString(36).slice(2, 12)}`;
  let status = "succeeded";

  if (isStripeConfigured() && !customerId.startsWith("cus_demo_")) {
    const stripe = getStripe();
    if (!stripe) return NextResponse.json({ error: "Stripe is unavailable." }, { status: 503 });
    const event = await stripe.billing.meterEvents.create({
      event_name: "ai_tokens_used",
      payload: { value: String(totalTokens), stripe_customer_id: customerId },
      timestamp: Math.floor(timestamp.getTime() / 1000),
    });
    eventId = event.identifier;
    status = "accepted";
  }

  const meterEvent = {
    id: eventId,
    event_name: "ai_tokens_used",
    customer_id: customerId,
    tokens: totalTokens,
    timestamp: timestamp.toISOString(),
    latency_ms: Date.now() - started,
    status,
    presetType,
  };
  addMeterEvent(meterEvent);

  return NextResponse.json({
    output: result.output,
    usage: {
      prompt_tokens: result.promptTokens,
      completion_tokens: result.completionTokens,
      total_tokens: totalTokens,
    },
    meterEvent,
  });
}
