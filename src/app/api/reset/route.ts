import { NextResponse } from "next/server";
import { resetLedger } from "@/lib/store";

export async function POST() {
  resetLedger();
  return NextResponse.json({ reset: true });
}
