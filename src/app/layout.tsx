import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "Event Manager AI — Multi-Agent Event Planner",
  description:
    "Plan any event anywhere in the world in minutes with 3 AI agents (Mastermind, Workhorse, Devil's Advocate) delivering schedules, budgets, checklists, and local-aware recommendations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen font-sans text-slate-900">
        {children}
      </body>
    </html>
  );
}
