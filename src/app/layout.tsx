import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseMeter — Usage-based AI billing",
  description: "Real-time AI usage metering with cross-border billing telemetry.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
