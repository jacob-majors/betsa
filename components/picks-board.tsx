"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { useAppState, type SavedPick } from "@/lib/app-state";
import {
  activityItems,
  arcadeGames,
  basketballCategories,
  featuredGames,
  nbaPlayers,
  promos,
  schoolBetCategories,
  sports,
  type PlayerPick,
} from "@/lib/mock-data";

type PickSelection = "more" | "less";
type BoardMode = "basketball" | "school";

type SlipPick = PlayerPick & {
  selection: PickSelection;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

export function PicksBoard({ fullPage = false }: { fullPage?: boolean }) {
  const { balance, bets, createCustomBet, placeSportsbookBet } = useAppState();
  const [boardMode, setBoardMode] = useState<BoardMode>("basketball");
  const [sport, setSport] = useState("NBA");
  const [basketballCategory, setBasketballCategory] = useState<(typeof basketballCategories)[number]>("All");
  const [search, setSearch] = useState("");
  const [slipMode, setSlipMode] = useState<"flex" | "power">("flex");
  const [stake, setStake] = useState(20);
  const [picks, setPicks] = useState<SlipPick[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState("");
  const [customCategory, setCustomCategory] = useState<(typeof schoolBetCategories)[number]>("School");
  const [customDetails, setCustomDetails] = useState("");
  const [customStake, setCustomStake] = useState(15);
  const [customPayout, setCustomPayout] = useState(30);

  const visiblePlayers = useMemo(() => {
    if (sport !== "NBA") return [];

    return nbaPlayers.filter((player) => {
      const passesFilter = basketballCategory === "All" || player.category === basketballCategory;
      const haystack = `${player.name} ${player.team} ${player.opponent} ${player.category}`.toLowerCase();
      return passesFilter && haystack.includes(search.toLowerCase().trim());
    });
  }, [basketballCategory, search, sport]);

  const projectedPayout = useMemo(() => {
    if (picks.length < 2) return 0;
    const multiplier = slipMode === "flex" ? Math.max(picks.length, 1) * 1.8 : Math.max(picks.length, 1) * 2.8;
    return stake * multiplier;
  }, [picks.length, slipMode, stake]);

  function togglePick(player: PlayerPick, selection: PickSelection) {
    setFeedback(null);
    setPicks((current) => {
      const existing = current.find((pick) => pick.id === player.id && pick.selection === selection);
      const cleaned = current.filter((pick) => pick.id !== player.id);
      if (existing) return cleaned;
      return [...cleaned, { ...player, selection }];
    });
  }

  function submitEntry() {
    const result = placeSportsbookBet({
      picks: picks.map<SavedPick>((pick) => ({
        id: pick.id,
        name: pick.name,
        team: pick.team,
        stat: pick.stat,
        line: pick.line,
        selection: pick.selection,
      })),
      stake,
      mode: slipMode,
      projectedPayout,
      category: basketballCategory === "All" ? "Basketball" : basketballCategory,
    });

    if (!result.ok) {
      setFeedback(result.message ?? "Unable to submit entry.");
      return;
    }

    setFeedback("Basketball bet saved and sent to the admin settlement queue.");
    setPicks([]);
  }

  function submitCustomBet() {
    const result = createCustomBet({
      title: customTitle,
      category: customCategory,
      details: customDetails,
      stake: customStake,
      projectedPayout: customPayout,
    });

    if (!result.ok) {
      setFeedback(result.message ?? "Unable to save custom bet.");
      return;
    }

    setFeedback("Custom school bet saved. You can settle it later from the admin page.");
    setCustomTitle("");
    setCustomDetails("");
  }

  return (
    <div className={`grid min-w-0 gap-6 ${fullPage ? "xl:grid-cols-[minmax(0,1fr)_380px]" : "xl:grid-cols-[minmax(0,1fr)_360px]"}`}>
      <div className="grid min-w-0 gap-6">
        <section className="grid min-w-0 items-start gap-6 overflow-hidden rounded-[32px] border border-white/8 bg-[radial-gradient(circle_at_top_right,rgba(191,255,98,0.14),transparent_28%),rgba(12,22,18,0.96)] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.34)] lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[#61f3a6]">Betting Hub</p>
            <h2 className="mt-3 max-w-[12ch] font-display text-4xl font-semibold leading-[0.94] text-white sm:text-6xl">
              Seamless board betting and make-your-own slips.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/62">
              Basketball markets are grouped into categories, and there&apos;s a second lane for school-side custom bets you can create in seconds and settle from admin later.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setBoardMode("basketball")}
                className={`rounded-2xl px-5 py-3 font-semibold transition ${boardMode === "basketball" ? "bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] text-[#07110f]" : "border border-white/10 bg-white/5 text-white"}`}
              >
                Basketball Board
              </button>
              <button
                type="button"
                onClick={() => setBoardMode("school")}
                className={`rounded-2xl px-5 py-3 font-semibold transition ${boardMode === "school" ? "bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] text-[#07110f]" : "border border-white/10 bg-white/5 text-white"}`}
              >
                School Custom Bets
              </button>
            </div>
          </div>

          <div className="min-w-0 rounded-[26px] border border-white/8 bg-black/20 p-5">
            <p className="text-sm uppercase tracking-[0.18em] text-white/45">Wallet Ready</p>
            <p className="mt-3 font-display text-5xl font-semibold text-white">{formatCurrency(balance)}</p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                ["Saved Bets", String(bets.length)],
                ["Board Mode", boardMode === "basketball" ? "NBA" : "School"],
                ["Admin Queue", String(bets.filter((bet) => bet.status === "pending").length)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-white/8 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/45">{label}</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {boardMode === "basketball" ? (
          <>
            <section className="overflow-hidden rounded-[28px] border border-white/8 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Slate</p>
                  <h3 className="font-display text-2xl font-semibold text-white">Tonight&apos;s Games</h3>
                </div>
                <span className="rounded-full border border-white/8 bg-white/5 px-3 py-2 text-sm text-white/55">
                  4 featured matchups
                </span>
              </div>
              <div className="grid gap-4 lg:grid-cols-4">
                {featuredGames.map((game) => (
                  <article key={game.teams} className="rounded-[24px] border border-white/8 bg-black/20 p-4">
                    <span className="inline-flex rounded-full bg-[#61f3a6]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#61f3a6]">
                      {game.status}
                    </span>
                    <p className="mt-4 font-display text-2xl font-semibold text-white">{game.teams}</p>
                    <p className="mt-2 text-sm text-white/50">{game.time}</p>
                    <p className="mt-4 text-sm leading-6 text-white/65">{game.note}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="overflow-hidden rounded-[28px] border border-white/8 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0">
                  <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Basketball Markets</p>
                  <h3 className="font-display text-2xl font-semibold text-white">Category-based NBA board</h3>
                </div>
                <div className="flex flex-col gap-3 lg:items-end">
                  <div className="flex flex-wrap gap-2">
                    {sports.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSport(item)}
                        className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                          sport === item
                            ? "border-[#61f3a6]/30 bg-[#61f3a6]/12 text-white"
                            : "border-white/8 bg-white/5 text-white/65 hover:bg-white/10"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    placeholder="Search player or team"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-[#61f3a6] lg:w-72"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {basketballCategories.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setBasketballCategory(item)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        basketballCategory === item
                          ? "border-[#61f3a6]/30 bg-[#61f3a6]/12 text-white"
                          : "border-white/8 bg-white/5 text-white/65 hover:bg-white/10"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-white/55">{visiblePlayers.length} picks available</p>
              </div>

              {sport !== "NBA" ? (
                <div className="mt-5 rounded-[24px] border border-dashed border-white/12 bg-black/20 p-6 text-white/60">
                  {sport} is marked coming soon in this mockup. Switch back to NBA for the category board.
                </div>
              ) : (
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  {visiblePlayers.map((player) => {
                    const moreActive = picks.some((pick) => pick.id === player.id && pick.selection === "more");
                    const lessActive = picks.some((pick) => pick.id === player.id && pick.selection === "less");

                    return (
                      <article key={player.id} className="min-w-0 rounded-[24px] border border-white/8 bg-black/20 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex items-center gap-3">
                            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(145deg,#c7ff5f_0%,#61f3a6_100%)] font-display font-semibold text-[#07110f]">
                              {getInitials(player.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-display text-xl font-semibold text-white">{player.name}</p>
                              <p className="truncate text-sm text-white/50">
                                {player.team} • {player.position} • {player.opponent}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full border border-white/8 bg-white/5 px-3 py-2 font-display text-lg font-semibold text-white">
                            {player.line}
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {[player.category, player.stat, player.tag].map((tag) => (
                            <span key={tag} className="rounded-full bg-white/6 px-3 py-2 text-sm font-medium text-white/70">
                              {tag}
                            </span>
                          ))}
                          <span
                            className={`rounded-full px-3 py-2 text-sm font-medium ${
                              player.direction === "up"
                                ? "bg-[#61f3a6]/12 text-[#61f3a6]"
                                : "bg-[#ff7c72]/12 text-[#ff7c72]"
                            }`}
                          >
                            {player.trend}
                          </span>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => togglePick(player, "more")}
                            className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                              moreActive
                                ? "bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] text-[#07110f]"
                                : "border border-white/8 bg-white/5 text-white hover:bg-white/10"
                            }`}
                          >
                            More
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePick(player, "less")}
                            className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                              lessActive
                                ? "bg-[#ff7c72]/14 text-[#ffb1ab]"
                                : "border border-white/8 bg-white/5 text-white hover:bg-white/10"
                            }`}
                          >
                            Less
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="overflow-hidden rounded-[28px] border border-white/8 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">School Specials</p>
                <h3 className="font-display text-2xl font-semibold text-white">Create your own custom bets</h3>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60">
                  Add lunch bets, class challenges, hallway races, pickup games, or anything random at school. Every one goes to the same admin cash-out queue.
                </p>
              </div>
              <div className="rounded-[22px] border border-white/8 bg-black/20 px-4 py-3 text-sm text-white/60">
                Easy to extend: add more categories in `lib/mock-data.ts`
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
              <div className="grid gap-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-white/60">Bet Title</label>
                  <input
                    value={customTitle}
                    onChange={(event) => setCustomTitle(event.target.value)}
                    placeholder="Who gets to lunch first tomorrow?"
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-[#61f3a6]"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-white/60">Category</label>
                  <div className="flex flex-wrap gap-2">
                    {schoolBetCategories.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCustomCategory(item)}
                        className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                          customCategory === item
                            ? "border-[#61f3a6]/30 bg-[#61f3a6]/12 text-white"
                            : "border-white/8 bg-white/5 text-white/65 hover:bg-white/10"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-white/60">Bet Details</label>
                  <textarea
                    value={customDetails}
                    onChange={(event) => setCustomDetails(event.target.value)}
                    placeholder="Example: Jacob says he can hit 8 free throws before class. Winner takes the pot."
                    rows={5}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-[#61f3a6]"
                  />
                </div>
              </div>

              <div className="grid gap-4 rounded-[24px] border border-white/8 bg-black/20 p-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-white/60">Stake</label>
                  <input
                    type="number"
                    min={5}
                    step={5}
                    value={customStake}
                    onChange={(event) => setCustomStake(Number(event.target.value))}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-[#61f3a6]"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-white/60">Projected Payout</label>
                  <input
                    type="number"
                    min={5}
                    step={5}
                    value={customPayout}
                    onChange={(event) => setCustomPayout(Number(event.target.value))}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-[#61f3a6]"
                  />
                </div>
                <div className="rounded-[22px] border border-white/8 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/45">Preview</p>
                  <p className="mt-2 font-display text-xl font-semibold text-white">
                    {customTitle || "Untitled custom bet"}
                  </p>
                  <p className="mt-2 text-sm text-white/58">{customCategory}</p>
                  <p className="mt-3 text-sm leading-6 text-white/58">
                    {customDetails || "Add details so the admin knows exactly what to settle."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={submitCustomBet}
                  className="rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-5 py-4 font-semibold text-[#07110f]"
                >
                  Save Custom Bet
                </button>
              </div>
            </div>
          </section>
        )}

        {!fullPage ? (
          <section className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-[28px] border border-white/8 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Arcade</p>
                  <h3 className="font-display text-2xl font-semibold text-white">Mini Games</h3>
                </div>
                <Link href="/games" className="text-sm font-semibold text-[#bfff62]">
                  View all
                </Link>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {arcadeGames.map((game) => (
                  <Link
                    key={game.title}
                    href={game.href}
                    className="rounded-[24px] border border-white/8 bg-black/20 p-4 transition hover:-translate-y-0.5 hover:border-[#61f3a6]/30"
                  >
                    <p className="font-display text-2xl font-semibold text-white">{game.title}</p>
                    <p className="mt-3 text-sm leading-6 text-white/60">{game.description}</p>
                    <span className="mt-4 inline-flex rounded-full bg-[#bfff62] px-3 py-2 text-sm font-semibold text-[#07110f]">
                      {game.reward}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-white/8 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
              <div className="mb-4">
                <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Momentum</p>
                <h3 className="font-display text-2xl font-semibold text-white">Live Feed</h3>
              </div>
              <div className="grid gap-3">
                {activityItems.map((item) => (
                  <article key={item.text} className="rounded-[22px] border border-white/8 bg-black/20 p-4">
                    <p className="font-display text-lg font-semibold text-white">Live Action</p>
                    <p className="mt-2 text-sm leading-6 text-white/60">{item.text}</p>
                    <p className="mt-3 text-xs uppercase tracking-[0.18em] text-white/38">{item.time}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </div>

      <aside className="grid min-w-0 gap-6">
        <section className="xl:sticky xl:top-28 rounded-[28px] border border-white/8 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Active Bet Builder</p>
              <h3 className="font-display text-2xl font-semibold text-white">
                {boardMode === "basketball" ? "Basketball Slip" : "School Bet"}
              </h3>
            </div>
            <span className="rounded-full border border-white/8 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.16em] text-white/50">
              Saved per user
            </span>
          </div>

          {boardMode === "basketball" ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSlipMode("flex")}
                  className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    slipMode === "flex"
                      ? "bg-[#61f3a6]/12 text-white ring-1 ring-[#61f3a6]/30"
                      : "border border-white/8 bg-white/5 text-white/65 hover:bg-white/10"
                  }`}
                >
                  Flex Play
                </button>
                <button
                  type="button"
                  onClick={() => setSlipMode("power")}
                  className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    slipMode === "power"
                      ? "bg-[#61f3a6]/12 text-white ring-1 ring-[#61f3a6]/30"
                      : "border border-white/8 bg-white/5 text-white/65 hover:bg-white/10"
                  }`}
                >
                  Power Play
                </button>
              </div>

              <label className="mt-5 block text-sm font-semibold text-white/58">Entry Amount</label>
              <div className="mt-2 flex gap-3">
                <input
                  type="number"
                  min={5}
                  step={5}
                  value={stake}
                  onChange={(event) => setStake(Number(event.target.value))}
                  className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base font-semibold text-white outline-none transition focus:border-[#61f3a6]"
                />
                <button
                  type="button"
                  onClick={() => setStake(25)}
                  className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10"
                >
                  Quick $25
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-[24px] bg-[linear-gradient(135deg,rgba(97,243,166,0.1),rgba(255,255,255,0.03))] p-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-white/40">Projected Win</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-white">{formatCurrency(projectedPayout)}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-white/40">Selected Picks</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-white">{picks.length}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {picks.length ? (
                  picks.map((pick) => (
                    <article key={`${pick.id}-${pick.selection}`} className="rounded-[22px] border border-white/8 bg-black/20 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-display text-lg font-semibold text-white">{pick.name}</p>
                          <p className="text-sm text-white/55">
                            {pick.team} • {pick.stat} • {pick.selection.toUpperCase()}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPicks((current) =>
                              current.filter((item) => !(item.id === pick.id && item.selection === pick.selection)),
                            )
                          }
                          className="rounded-full border border-white/8 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/60 transition hover:bg-white/10"
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="rounded-[24px] border border-dashed border-white/12 bg-black/20 p-5 text-sm leading-6 text-white/55">
                    Pick players from the NBA board to build a saved basketball slip.
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={submitEntry}
                className="mt-5 w-full rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-5 py-4 font-semibold text-[#07110f]"
              >
                Save Basketball Bet
              </button>
            </>
          ) : (
            <div className="mt-5 grid gap-4">
              <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-white/40">Current custom bet</p>
                <p className="mt-2 font-display text-xl font-semibold text-white">
                  {customTitle || "No title yet"}
                </p>
                <p className="mt-2 text-sm text-white/58">{customCategory}</p>
                <p className="mt-3 text-sm leading-6 text-white/58">
                  {customDetails || "Use the form on the left to describe the school bet."}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-white/6 p-3">
                    <p className="text-white/45">Stake</p>
                    <p className="mt-1 font-display text-xl text-white">{formatCurrency(customStake)}</p>
                  </div>
                  <div className="rounded-2xl bg-white/6 p-3">
                    <p className="text-white/45">Projected</p>
                    <p className="mt-1 font-display text-xl text-white">{formatCurrency(customPayout)}</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={submitCustomBet}
                className="w-full rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-5 py-4 font-semibold text-[#07110f]"
              >
                Save School Bet
              </button>
            </div>
          )}

          {feedback ? (
            <div className="mt-4 rounded-[18px] border border-white/8 bg-black/20 px-4 py-3 text-sm text-white/70">
              {feedback}
            </div>
          ) : null}
        </section>

        <section className="rounded-[28px] border border-white/8 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Saved Bets</p>
              <h3 className="font-display text-2xl font-semibold text-white">Recent Entries</h3>
            </div>
            <span className="text-sm text-white/45">{bets.length}</span>
          </div>
          <div className="grid gap-3">
            {bets.length ? (
              bets.slice(0, 5).map((bet) => (
                <article key={bet.id} className="rounded-[22px] border border-white/8 bg-black/20 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-semibold text-white">{bet.title}</p>
                      <p className="text-sm text-white/58">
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
                </article>
              ))
            ) : (
              <p className="rounded-[22px] border border-dashed border-white/12 bg-black/20 p-4 text-sm text-white/50">
                Saved bets will stay here after refresh.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-[28px] border border-white/8 bg-white/5 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
          <div className="mb-4">
            <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Promos</p>
            <h3 className="font-display text-2xl font-semibold text-white">Boosts & Drops</h3>
          </div>
          <div className="grid gap-3">
            {promos.map((promo) => (
              <article key={promo.title} className="flex items-center gap-4 rounded-[22px] border border-white/8 bg-black/20 p-4">
                <div className="grid size-11 place-items-center rounded-2xl bg-[linear-gradient(135deg,#f3c85c_0%,#ffe79d_100%)] font-display font-semibold text-[#07110f]">
                  {promo.badge}
                </div>
                <div>
                  <p className="font-display text-lg font-semibold text-white">{promo.title}</p>
                  <p className="text-sm leading-6 text-white/58">{promo.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
