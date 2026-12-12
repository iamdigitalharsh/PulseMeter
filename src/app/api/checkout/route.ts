import { NextRequest, NextResponse } from "next/server";
import { activateCustomer } from "@/lib/store";
import { getStripe, hasStripeBilling } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { email?: string };
  const email = body.email?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  if (hasStripeBilling()) {
    const stripe = getStripe();
    if (!stripe) return NextResponse.json({ error: "Stripe is unavailable." }, { status: 503 });
    const customer = await stripe.customers.create({ email });
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customer.id,
      line_items: [{ price: process.env.STRIPE_METERED_PRICE_ID, quantity: 1 }],
      automatic_tax: { enabled: true },
      success_url: `${request.nextUrl.origin}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.nextUrl.origin}/?checkout=cancelled`,
    });
    return NextResponse.json({ url: session.url });
  }

  await new Promise((resolve) => setTimeout(resolve, 600));
  const customerId = `cus_demo_${Math.random().toString(36).slice(2, 8)}`;
  const subscriptionId = `sub_demo_${Math.random().toString(36).slice(2, 8)}`;
  activateCustomer(email, customerId, subscriptionId);
  return NextResponse.json({ demo: true, customerId, subscriptionId });
}

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id");
  if (!sessionId) return NextResponse.json({ error: "Missing checkout session ID." }, { status: 400 });
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "Stripe is unavailable." }, { status: 503 });
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.status !== "complete" || !session.customer || !session.subscription) {
    return NextResponse.json({ error: "Checkout has not completed." }, { status: 409 });
  }
  const customerId = typeof session.customer === "string" ? session.customer : session.customer.id;
  const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
  activateCustomer(session.customer_details?.email ?? "builder@globalstartup.io", customerId, subscriptionId);
  return NextResponse.json({ active: true });
}
