import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Heebo, Jost } from "next/font/google";

import { AnalyticsProvider } from "@/components/analytics/analytics-provider";
import { CookieConsentBanner } from "@/components/analytics/cookie-consent-banner";
import { MicrosoftClarity } from "@/components/analytics/microsoft-clarity";
import { cn } from "@/lib/utils";

import "./globals.css";

const heebo = Heebo({ subsets: ["latin"], variable: "--font-heebo" });
const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: "Debo — offres d’emploi",
  description: "Job board Solinet",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={cn("font-sans", heebo.variable, jost.variable, dmSans.variable)}
    >
      <body
        className="flex min-h-svh flex-col bg-background text-foreground antialiased"
        suppressHydrationWarning
      >
        <MicrosoftClarity />
        <AnalyticsProvider />
        <CookieConsentBanner />
        {children}
      </body>
    </html>
  );
}
