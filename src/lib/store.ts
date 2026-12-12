export type Currency = "USD" | "EUR" | "GBP" | "INR";

export type MeterEvent = {
  id: string;
  event_name: string;
  customer_id: string;
  tokens: number;
  timestamp: string;
  latency_ms: number;
  status: string;
  presetType?: string;
};

export type Ledger = {
  customerId: string | null;
  subscriptionId: string | null;
  email: string;
  totalTokens: number;
  events: MeterEvent[];
};

const demoEvents: MeterEvent[] = [
  {
    id: "mtr_evt_8v4f2k1c",
    event_name: "ai_tokens_used",
    customer_id: "cus_demo_9x82kL",
    tokens: 1240,
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    latency_ms: 842,
    status: "succeeded",
    presetType: "Contract risk audit",
  },
  {
    id: "mtr_evt_2p7m9d3a",
    event_name: "ai_tokens_used",
    customer_id: "cus_demo_9x82kL",
    tokens: 860,
    timestamp: new Date(Date.now() - 1000 * 60 * 7).toISOString(),
    latency_ms: 716,
    status: "succeeded",
    presetType: "Launch copy localization",
  },
];

const globalForLedger = globalThis as typeof globalThis & { pulseLedger?: Ledger };

export function getLedger(): Ledger {
  if (!globalForLedger.pulseLedger) {
    globalForLedger.pulseLedger = {
      customerId: null,
      subscriptionId: null,
      email: "builder@globalstartup.io",
      totalTokens: demoEvents.reduce((total, event) => total + event.tokens, 0),
      events: [...demoEvents],
    };
  }
  return globalForLedger.pulseLedger;
}

export function addMeterEvent(event: MeterEvent): void {
  const ledger = getLedger();
  ledger.events.unshift(event);
  ledger.totalTokens += event.tokens;
  if (ledger.events.length > 50) ledger.events.length = 50;
}

export function activateCustomer(email: string, customerId: string, subscriptionId: string): void {
  const ledger = getLedger();
  ledger.customerId = customerId;
  ledger.subscriptionId = subscriptionId;
  ledger.email = email;
}

export function resetLedger(): void {
  globalForLedger.pulseLedger = undefined;
}
