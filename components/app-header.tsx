import Link from "next/link";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

import { navItems } from "@/lib/mock-data";

import { WalletButton } from "./wallet-button";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#07110f]/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid size-14 place-items-center rounded-[18px] bg-[linear-gradient(145deg,#c7ff5f_0%,#61f3a6_100%)] font-display text-lg font-semibold text-[#07110f] shadow-[0_16px_34px_rgba(43,209,127,0.24)]">
              GL
            </div>
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.22em] text-white/45">Fantasy Board</p>
              <h1 className="font-display text-2xl font-semibold text-white">GreenLight Picks</h1>
            </div>
          </Link>
        </div>

        <nav className="flex flex-wrap gap-2" aria-label="Primary">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full border border-white/8 bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 transition hover:-translate-y-0.5 hover:border-[#61f3a6]/35 hover:bg-white/8"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          <WalletButton />
          <Show when="signed-out">
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                <SignInButton mode="modal">Sign In</SignInButton>
              </div>
              <div className="rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-4 py-3 text-sm font-semibold text-[#07110f] shadow-[0_16px_34px_rgba(43,209,127,0.24)] transition hover:-translate-y-0.5">
                <SignUpButton mode="modal">Sign Up</SignUpButton>
              </div>
            </div>
          </Show>
          <Show when="signed-in">
            <UserButton
              appearance={{
                elements: {
                  userButtonAvatarBox: "ring-2 ring-white/10",
                },
              }}
            />
          </Show>
        </div>
      </div>
    </header>
  );
}
