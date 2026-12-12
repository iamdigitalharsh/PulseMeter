import { NextRequest, NextResponse } from "next/server";
import { getLedger } from "@/lib/store";
import { getStripe, hasStripeBilling } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const { customerId } = (await request.json()) as { customerId?: string };
  const id = customerId || getLedger().customerId;
  if (!id) return NextResponse.json({ error: "No billing customer is active." }, { status: 409 });
  if (hasStripeBilling() && !id.startsWith("cus_demo_")) {
    const stripe = getStripe();
    if (!stripe) return NextResponse.json({ error: "Stripe is unavailable." }, { status: 503 });
    const session = await stripe.billingPortal.sessions.create({
      customer: id,
      return_url: request.nextUrl.origin,
    });
    return NextResponse.json({ url: session.url, demo: false });
  }
  return NextResponse.json({ demo: true });
}
