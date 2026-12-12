import { NextResponse } from "next/server";
import { getLedger } from "@/lib/store";
import { hasStripeBilling } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export async function GET() {
  const ledger = getLedger();
  return NextResponse.json({
    mode: hasStripeBilling() ? "live" : "demo",
    active: Boolean(ledger.customerId),
    ledger,
    ratePerThousandUsd: 0.002,
  });
}
