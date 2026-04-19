import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";

import { AppHeader } from "@/components/app-header";
import { AppStateProvider } from "@/lib/app-state";

import "./globals.css";

export const metadata: Metadata = {
  title: "GreenLight Picks",
  description: "PrizePicks-style fantasy picks UI with Clerk auth and interactive mini games.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#07110f] font-body text-white antialiased">
        <ClerkProvider>
          <AppStateProvider>
            <div className="pointer-events-none fixed inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:120px_120px] [mask-image:radial-gradient(circle_at_center,black_55%,transparent_95%)]" />
            <div className="relative flex min-h-screen flex-col bg-[radial-gradient(circle_at_top_left,rgba(97,243,166,0.18),transparent_28%),radial-gradient(circle_at_top_right,rgba(191,255,98,0.1),transparent_24%),linear-gradient(180deg,#06100d_0%,#091613_100%)]">
              <AppHeader />
              {children}
            </div>
          </AppStateProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
