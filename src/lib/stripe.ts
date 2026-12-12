import Stripe from "stripe";

let stripeClient: Stripe | null = null;

export function hasStripeBilling(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_METERED_PRICE_ID);
}

export function getStripe(): Stripe | null {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  if (!stripeClient) stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  return stripeClient;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
