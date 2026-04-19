"use client";

import { useMemo, useState } from "react";

import { depositPresets } from "@/lib/mock-data";
import { useAppState } from "@/lib/app-state";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

export function WalletButton() {
  const { addFunds, balance, transactions } = useAppState();
  const [isOpen, setIsOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState(25);

  const balanceCopy = useMemo(() => formatCurrency(balance), [balance]);

  const chartSlices = useMemo(() => {
    const trackedSources = ["sportsbook", "plinko", "mines", "spin"] as const;
    const breakdown = trackedSources
      .map((source) => {
        const total = transactions
          .filter((item) => item.source === source)
          .reduce((sum, item) => sum + Math.abs(item.net), 0);
        return { source, total };
      })
      .filter((item) => item.total > 0);

    const totalAmount = breakdown.reduce((sum, item) => sum + item.total, 0);
    const colors = {
      sportsbook: "#61f3a6",
      plinko: "#bfff62",
      mines: "#f3c85c",
      spin: "#ff8b7f",
    } as const;

    let running = 0;
    const gradient = breakdown.length
      ? breakdown
          .map((item) => {
            const start = (running / totalAmount) * 100;
            running += item.total;
            const end = (running / totalAmount) * 100;
            return `${colors[item.source]} ${start}% ${end}%`;
          })
          .join(", ")
      : "rgba(255,255,255,0.14) 0% 100%";

    return {
      breakdown,
      gradient,
    };
  }, [transactions]);

  const totals = useMemo(() => {
    const realized = transactions.filter((item) => item.type === "result");
    const wins = realized.filter((item) => item.net > 0).reduce((sum, item) => sum + item.net, 0);
    const losses = realized
      .filter((item) => item.net < 0)
      .reduce((sum, item) => sum + Math.abs(item.net), 0);

    return { wins, losses };
  }, [transactions]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="group flex items-center gap-3 rounded-[20px] border border-white/10 bg-white/5 px-3 py-2 shadow-[0_14px_34px_rgba(0,0,0,0.25)] transition hover:-translate-y-0.5 hover:border-[#bfff62]/30 hover:bg-white/8"
      >
        <div className="text-left">
          <p className="text-[0.65rem] uppercase tracking-[0.2em] text-white/55">My Funds</p>
          <p className="font-display text-lg font-semibold text-white">{balanceCopy}</p>
        </div>
        <span className="rounded-full bg-white/8 px-3 py-2 text-sm font-semibold text-[#bfff62] transition group-hover:bg-[#bfff62] group-hover:text-[#07110f]">
          Wallet
        </span>
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <button
            type="button"
            aria-label="Close wallet"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-[#040807]/80 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-4xl rounded-[30px] border border-white/10 bg-[radial-gradient(circle_at_top_right,rgba(191,255,98,0.16),transparent_28%),rgba(10,19,16,0.98)] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-[0.72rem] uppercase tracking-[0.22em] text-white/50">Wallet</p>
                <h3 className="font-display text-3xl font-semibold text-white">Funds and performance</h3>
                <p className="mt-2 text-sm text-white/60">
                  Deposits, winnings, and losses persist for each signed-in user on this device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/75 transition hover:bg-white/10"
              >
                Close
              </button>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="grid gap-5">
                <div className="rounded-[24px] border border-white/8 bg-white/5 p-5">
                  <p className="text-sm uppercase tracking-[0.18em] text-white/45">Available Balance</p>
                  <p className="mt-3 font-display text-5xl font-semibold text-white">{balanceCopy}</p>
                  <p className="mt-2 text-sm text-white/55">
                    Use quick amounts below or enter your own deposit amount.
                  </p>
                </div>

                <div className="rounded-[24px] border border-white/8 bg-white/5 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm uppercase tracking-[0.18em] text-white/45">Wins vs losses</p>
                      <p className="mt-2 font-display text-2xl font-semibold text-white">
                        {formatCurrency(totals.wins)} won
                      </p>
                    </div>
                    <p className="font-display text-2xl font-semibold text-[#ff8b7f]">
                      {formatCurrency(totals.losses)} lost
                    </p>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {[
                      {
                        label: "Winnings",
                        value: totals.wins,
                        total: totals.wins + totals.losses,
                        bar: "bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)]",
                      },
                      {
                        label: "Losses",
                        value: totals.losses,
                        total: totals.wins + totals.losses,
                        bar: "bg-[linear-gradient(135deg,#ff8b7f_0%,#ff5f73_100%)]",
                      },
                    ].map((item) => (
                      <div key={item.label}>
                        <div className="mb-2 flex items-center justify-between text-sm text-white/60">
                          <span>{item.label}</span>
                          <span>{formatCurrency(item.value)}</span>
                        </div>
                        <div className="h-3 rounded-full bg-black/25 p-0.5">
                          <div
                            className={`h-full rounded-full ${item.bar}`}
                            style={{
                              width: `${item.total ? (item.value / item.total) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-1 flex flex-wrap gap-3">
                  {depositPresets.map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setCustomAmount(amount)}
                      className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                        customAmount === amount
                          ? "border-[#bfff62] bg-[#bfff62] text-[#07110f]"
                          : "border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
                      }`}
                    >
                      {formatCurrency(amount)}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="number"
                    min={10}
                    step={5}
                    value={customAmount}
                    onChange={(event) => setCustomAmount(Number(event.target.value))}
                    className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-base font-semibold text-white outline-none transition focus:border-[#61f3a6]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customAmount || customAmount < 1) return;
                      addFunds(customAmount);
                      setIsOpen(false);
                    }}
                    className="rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-6 py-4 font-semibold text-[#07110f] shadow-[0_18px_38px_rgba(43,209,127,0.25)] transition hover:-translate-y-0.5"
                  >
                    Add Money
                  </button>
                </div>
              </div>

              <div className="grid gap-5">
                <div className="rounded-[24px] border border-white/8 bg-white/5 p-5">
                  <p className="text-sm uppercase tracking-[0.18em] text-white/45">Where results came from</p>
                  <div className="mt-5 flex items-center gap-5">
                    <div
                      className="grid size-40 place-items-center rounded-full"
                      style={{ background: `conic-gradient(${chartSlices.gradient})` }}
                    >
                      <div className="grid size-24 place-items-center rounded-full bg-[#0b1512] text-center">
                        <span className="text-xs uppercase tracking-[0.16em] text-white/40">Tracked</span>
                        <span className="font-display text-xl font-semibold text-white">
                          {chartSlices.breakdown.length}
                        </span>
                      </div>
                    </div>
                    <div className="grid gap-3 text-sm text-white/70">
                      {chartSlices.breakdown.length ? (
                        chartSlices.breakdown.map((item) => (
                          <div key={item.source} className="flex items-center gap-3">
                            <span
                              className="size-3 rounded-full"
                              style={{
                                background:
                                  item.source === "sportsbook"
                                    ? "#61f3a6"
                                    : item.source === "plinko"
                                      ? "#bfff62"
                                      : item.source === "mines"
                                        ? "#f3c85c"
                                        : "#ff8b7f",
                              }}
                            />
                            <span className="capitalize">{item.source}</span>
                            <span className="ml-auto">{formatCurrency(item.total)}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-white/50">Play games or settle bets to fill the chart.</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-[24px] border border-white/8 bg-white/5 p-5">
                  <p className="text-sm uppercase tracking-[0.18em] text-white/45">Recent results</p>
                  <div className="mt-4 grid gap-3">
                    {transactions.length ? (
                      transactions.slice(0, 5).map((item) => (
                        <div key={item.id} className="rounded-[18px] border border-white/8 bg-black/20 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="font-display text-lg font-semibold text-white">{item.label}</p>
                              <p className="text-xs uppercase tracking-[0.16em] text-white/38">
                                {item.source}
                              </p>
                            </div>
                            <span className={item.net >= 0 ? "text-[#61f3a6]" : "text-[#ff8b7f]"}>
                              {item.net >= 0 ? "+" : "-"}
                              {formatCurrency(Math.abs(item.net))}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-white/50">No deposits or settled results yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
