import { NextRequest, NextResponse } from "next/server";
import { activateCustomer } from "@/lib/store";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  const rawBody = await request.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid Stripe webhook signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (typeof session.customer === "string" && typeof session.subscription === "string") {
      activateCustomer(session.customer_details?.email ?? "builder@globalstartup.io", session.customer, session.subscription);
    }
  }
  if (event.type === "invoice.paid") {
    console.info("Stripe invoice paid:", event.data.object.id);
  }
  return NextResponse.json({ received: true });
}
