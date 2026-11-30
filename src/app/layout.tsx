import "@fontsource-variable/newsreader/wght.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Relay Desk — AI Support Operations",
  description: "A deterministic support operations console with cited answers, approval-gated actions, and reliability evaluations.",
  metadataBase: new URL("https://ai-support-ops-console.vercel.app"),
  openGraph: {
    type: "website",
    url: "/",
    title: "Relay Desk — AI Support Operations",
    description: "Cited answers, approval-gated actions and reliability evals in one support console.",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
