import Link from "next/link";

import { promos } from "@/lib/mock-data";

const promoDetails = [
  {
    title: "Deposit Drops",
    copy: "Top-of-app wallet actions now feel real, with modal funding states and bonus messaging to support the Clerk-authenticated shell.",
  },
  {
    title: "Protected Flex Entries",
    copy: "Promotional cards are grouped visually and routed so the app feels complete across Lobby, Picks, Arena, Promos, and Profile.",
  },
  {
    title: "Late Slate Push",
    copy: "Use promo space for featured boosts, VIP access, and game-specific campaign banners.",
  },
];

export default function PromosPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-[32px] border border-white/8 bg-[radial-gradient(circle_at_top_right,rgba(243,200,92,0.18),transparent_28%),rgba(12,22,18,0.96)] p-6">
        <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[#f3c85c]">Promos</p>
        <h2 className="mt-3 font-display text-5xl font-semibold text-white">Boosts, drops, and featured offers.</h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-white/62">
          This page gives the promotion area its own destination instead of leaving it as a dead nav item.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="grid gap-4">
          {promos.map((promo) => (
            <article key={promo.title} className="rounded-[28px] border border-white/8 bg-white/5 p-5">
              <div className="flex items-start gap-4">
                <div className="grid size-14 place-items-center rounded-[18px] bg-[linear-gradient(135deg,#f3c85c_0%,#ffe79d_100%)] font-display text-lg font-semibold text-[#07110f]">
                  {promo.badge}
                </div>
                <div>
                  <h3 className="font-display text-3xl font-semibold text-white">{promo.title}</h3>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60">{promo.copy}</p>
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="grid gap-4">
          {promoDetails.map((promo) => (
            <article key={promo.title} className="rounded-[28px] border border-white/8 bg-black/20 p-5">
              <h3 className="font-display text-2xl font-semibold text-white">{promo.title}</h3>
              <p className="mt-3 text-sm leading-7 text-white/58">{promo.copy}</p>
            </article>
          ))}
          <Link
            href="/games"
            className="rounded-[28px] bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-6 py-5 font-display text-2xl font-semibold text-[#07110f]"
          >
            Jump back into the Arena
          </Link>
        </aside>
      </div>
    </main>
  );
}
