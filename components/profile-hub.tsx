"use client";

import Link from "next/link";
import { Show, SignInButton, SignUpButton } from "@clerk/nextjs";

import { useAppState } from "@/lib/app-state";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

export function ProfileHub({ userId }: { userId: string | null }) {
  const { allBets, bets, currentUserLabel, isAdmin, settleBet } = useAppState();

  const pendingBets = allBets.filter((bet) => bet.status === "pending");

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-[32px] border border-white/8 bg-[radial-gradient(circle_at_top_right,rgba(97,243,166,0.16),transparent_28%),rgba(12,22,18,0.96)] p-6">
        <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[#61f3a6]">Profile</p>
        <h2 className="mt-3 font-display text-5xl font-semibold text-white">
          {userId ? `Welcome back, ${currentUserLabel}.` : "Sign in to unlock the account view."}
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-white/62">
          Your bets and game results now persist per signed-in user on this device, and the admin account can settle pending entries here.
        </p>
      </section>

      {userId ? (
        <>
          <section className="grid gap-6 lg:grid-cols-3">
            {[
              ["Your Saved Bets", String(bets.length)],
              ["Pending Bets", String(bets.filter((bet) => bet.status === "pending").length)],
              ["Admin Access", isAdmin ? "Enabled" : "Viewer"],
            ].map(([label, value]) => (
              <article key={label} className="rounded-[28px] border border-white/8 bg-white/5 p-5">
                <p className="text-[0.72rem] uppercase tracking-[0.2em] text-white/45">{label}</p>
                <p className="mt-3 font-display text-3xl font-semibold text-white">{value}</p>
              </article>
            ))}
          </section>

          <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[28px] border border-white/8 bg-white/5 p-5">
              <div className="mb-4">
                <p className="text-[0.72rem] uppercase tracking-[0.2em] text-white/45">Your History</p>
                <h3 className="font-display text-3xl font-semibold text-white">Saved entries</h3>
              </div>
              <div className="grid gap-3">
                {bets.length ? (
                  bets.map((bet) => (
                    <article key={bet.id} className="rounded-[22px] border border-white/8 bg-black/20 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-lg font-semibold text-white">{bet.title}</p>
                          <p className="text-sm text-white/55">
                            {bet.category} • Stake {formatCurrency(bet.stake)} • Projected {formatCurrency(bet.projectedPayout)}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
                            bet.status === "pending"
                              ? "bg-[#f3c85c]/12 text-[#f3c85c]"
                              : bet.status === "cashed_out"
                                ? "bg-[#61f3a6]/12 text-[#61f3a6]"
                                : "bg-[#ff8b7f]/12 text-[#ff8b7f]"
                          }`}
                        >
                          {bet.status.replace("_", " ")}
                        </span>
                      </div>
                      {bet.settledAmount !== undefined ? (
                        <p className="mt-3 text-sm text-white/50">
                          Settled for {formatCurrency(bet.settledAmount)}
                        </p>
                      ) : null}
                      <p className="mt-2 text-sm leading-6 text-white/45">{bet.details}</p>
                    </article>
                  ))
                ) : (
                  <p className="rounded-[22px] border border-dashed border-white/12 bg-black/20 p-4 text-sm text-white/50">
                    Submit a card from the lobby or picks page to see it here.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-[28px] border border-white/8 bg-white/5 p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[0.72rem] uppercase tracking-[0.2em] text-white/45">Admin</p>
                  <h3 className="font-display text-3xl font-semibold text-white">Cash out player bets</h3>
                </div>
                <span className={`rounded-full px-3 py-2 text-xs uppercase tracking-[0.16em] ${isAdmin ? "bg-[#61f3a6]/12 text-[#61f3a6]" : "bg-white/6 text-white/55"}`}>
                  {isAdmin ? "Live" : "Locked"}
                </span>
              </div>

              {isAdmin ? (
                <div className="grid gap-3">
                  {pendingBets.length ? (
                    pendingBets.map((bet) => (
                      <article key={bet.id} className="rounded-[22px] border border-white/8 bg-black/20 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-display text-lg font-semibold text-white">{bet.displayName}</p>
                            <p className="text-sm text-white/55">
                              {bet.title} • Stake {formatCurrency(bet.stake)}
                            </p>
                            <p className="mt-1 text-sm text-white/45">
                              {bet.category} • Projected {formatCurrency(bet.projectedPayout)}
                            </p>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">{bet.details}</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => settleBet(bet.id, "cashout", bet.projectedPayout)}
                              className="rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-4 py-2 text-sm font-semibold text-[#07110f]"
                            >
                              Cash Out Full
                            </button>
                            <button
                              type="button"
                              onClick={() => settleBet(bet.id, "cashout", bet.stake * 1.5)}
                              className="rounded-2xl border border-white/8 bg-white/5 px-4 py-2 text-sm font-semibold text-white"
                            >
                              Cash Out 1.5x
                            </button>
                            <button
                              type="button"
                              onClick={() => settleBet(bet.id, "loss")}
                              className="rounded-2xl border border-[#ff8b7f]/20 bg-[#ff8b7f]/12 px-4 py-2 text-sm font-semibold text-[#ff8b7f]"
                            >
                              Mark Lost
                            </button>
                          </div>
                        </div>
                      </article>
                    ))
                  ) : (
                    <p className="rounded-[22px] border border-dashed border-white/12 bg-black/20 p-4 text-sm text-white/50">
                      No pending bets to settle right now.
                    </p>
                  )}
                </div>
              ) : (
                <p className="rounded-[22px] border border-dashed border-white/12 bg-black/20 p-4 text-sm text-white/50">
                  The first signed-in user on this device becomes the local admin for this demo and can cash out saved player bets here.
                </p>
              )}
            </div>
          </section>
        </>
      ) : (
        <section className="rounded-[28px] border border-white/8 bg-white/5 p-6">
          <h3 className="font-display text-3xl font-semibold text-white">Create your first test user</h3>
          <p className="mt-3 max-w-2xl text-base leading-7 text-white/60">
            Use the Clerk buttons below or the nav buttons to sign up locally. Once the profile icon appears in the header, your auth shell and per-user saved bets are working.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Show when="signed-out">
              <div className="flex flex-wrap gap-3">
                <div className="rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-5 py-3 font-semibold text-[#07110f]">
                  <SignUpButton mode="modal">Sign Up</SignUpButton>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-semibold text-white">
                  <SignInButton mode="modal">Sign In</SignInButton>
                </div>
              </div>
            </Show>
          </div>
          <div className="mt-6 grid gap-3 lg:grid-cols-3">
            <Link href="https://clerk.com/docs/guides/organizations/overview" className="rounded-[22px] border border-white/8 bg-black/20 p-4 text-white/75">
              Explore Organizations
            </Link>
            <Link href="https://clerk.com/docs/reference/components/overview" className="rounded-[22px] border border-white/8 bg-black/20 p-4 text-white/75">
              Browse Components
            </Link>
            <Link href="https://dashboard.clerk.com/" className="rounded-[22px] border border-white/8 bg-black/20 p-4 text-white/75">
              Open Dashboard
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
