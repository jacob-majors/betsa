"use client";

import { useEffect, useMemo, useState } from "react";

import { useAppState } from "@/lib/app-state";

const plinkoMultipliers = [0.2, 0.5, 1, 2, 5, 2, 1, 0.5, 0.2];
const spinPrizes = [
  { label: "$5 Bonus", net: 5 },
  { label: "Protected Entry", net: 8 },
  { label: "2x Boost", net: 12 },
  { label: "Arena Ticket", net: 6 },
  { label: "$15 Bonus", net: 15 },
  { label: "Free Pick", net: 4 },
];
const minesCount = 5;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

function generateMineBoard() {
  const mineSet = new Set<number>();
  while (mineSet.size < minesCount) {
    mineSet.add(Math.floor(Math.random() * 20));
  }
  return Array.from(mineSet);
}

export function GamesArena() {
  const { balance, recordGameResult } = useAppState();
  const [plinkoDrop, setPlinkoDrop] = useState<number | null>(null);
  const [plinkoRows, setPlinkoRows] = useState<number[]>([]);
  const [plinkoStake, setPlinkoStake] = useState(10);
  const [ballPosition, setBallPosition] = useState({ top: 0, left: 50 });
  const [isDropping, setIsDropping] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);
  const [spinPrize, setSpinPrize] = useState("Ready to spin");
  const [minesStake, setMinesStake] = useState(10);
  const [mineTiles, setMineTiles] = useState<number[]>(() => generateMineBoard());
  const [revealedTiles, setRevealedTiles] = useState<number[]>([]);
  const [minesStatus, setMinesStatus] = useState<"playing" | "won" | "lost">("playing");
  const [streakStep, setStreakStep] = useState(0);

  const plinkoWin = useMemo(() => {
    if (plinkoDrop === null) return 0;
    return plinkoStake * plinkoMultipliers[plinkoDrop];
  }, [plinkoDrop, plinkoStake]);

  const minesMultiplier = useMemo(() => 1 + revealedTiles.length * 0.45, [revealedTiles.length]);
  const minesCashout = useMemo(() => minesStake * minesMultiplier, [minesMultiplier, minesStake]);

  useEffect(() => {
    if (!isDropping || !plinkoRows.length) return;

    const horizontalTrack = [50];

    plinkoRows.forEach((move) => {
      const previous = horizontalTrack[horizontalTrack.length - 1];
      horizontalTrack.push(previous + (move === 0 ? -7 : 7));
    });

    const landingLeft = 10 + ((plinkoDrop ?? 0) / (plinkoMultipliers.length - 1)) * 80;
    horizontalTrack.push(landingLeft);

    const timeouts = horizontalTrack.map((left, index) =>
      window.setTimeout(() => {
        const progress = index / Math.max(horizontalTrack.length - 1, 1);
        setBallPosition({
          top: progress * 86,
          left,
        });
      }, index * 180),
    );

    const cleanupTimer = window.setTimeout(() => {
      setIsDropping(false);
      if (plinkoDrop !== null) {
        recordGameResult({
          source: "plinko",
          stake: plinkoStake,
          payout: plinkoStake * plinkoMultipliers[plinkoDrop],
          label: `Plinko ${plinkoMultipliers[plinkoDrop]}x landing`,
        });
      }
    }, horizontalTrack.length * 180 + 120);

    return () => {
      timeouts.forEach((timeout) => window.clearTimeout(timeout));
      window.clearTimeout(cleanupTimer);
    };
  }, [isDropping, plinkoDrop, plinkoRows, plinkoStake, recordGameResult]);

  function handleDropChip() {
    if (isDropping) return;

    const rows = Array.from({ length: 7 }, () => Math.floor(Math.random() * 2));
    const slot = Math.floor(Math.random() * plinkoMultipliers.length);
    setBallPosition({ top: 0, left: 50 });
    setPlinkoRows(rows);
    setPlinkoDrop(slot);
    setIsDropping(true);
  }

  function handleSpinWheel() {
    const prizeIndex = Math.floor(Math.random() * spinPrizes.length);
    const prize = spinPrizes[prizeIndex];
    const rotations = 1440 + prizeIndex * (360 / spinPrizes.length);
    setSpinAngle(rotations);
    setSpinPrize(prize.label);
    recordGameResult({
      source: "spin",
      stake: 5,
      payout: 5 + prize.net,
      label: `Flex Spin: ${prize.label}`,
    });
  }

  function resetMinesBoard() {
    setMineTiles(generateMineBoard());
    setRevealedTiles([]);
    setMinesStatus("playing");
  }

  function revealTile(index: number) {
    if (minesStatus !== "playing" || revealedTiles.includes(index)) return;

    if (mineTiles.includes(index)) {
      setRevealedTiles((current) => [...current, index]);
      setMinesStatus("lost");
      recordGameResult({
        source: "mines",
        stake: minesStake,
        payout: 0,
        label: "Mines board exploded",
      });
      return;
    }

    setRevealedTiles((current) => [...current, index]);
  }

  function cashOutMines() {
    if (!revealedTiles.length || minesStatus !== "playing") return;
    setMinesStatus("won");
    recordGameResult({
      source: "mines",
      stake: minesStake,
      payout: minesCashout,
      label: `Mines cashed out after ${revealedTiles.length} safe picks`,
    });
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-[32px] border border-white/8 bg-[radial-gradient(circle_at_top_right,rgba(97,243,166,0.16),transparent_26%),rgba(12,22,18,0.96)] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.34)]">
        <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[#61f3a6]">Arena</p>
        <h2 className="mt-3 font-display text-5xl font-semibold text-white">Mini games that actually move.</h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-white/62">
          Plinko is animated and random, Mines now hides fresh hazards every round, and each settled result feeds the wallet graph with where the money came from.
        </p>
        <p className="mt-3 text-sm uppercase tracking-[0.18em] text-white/45">
          Current wallet: {formatCurrency(balance)}
        </p>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section id="plinko" className="rounded-[28px] border border-white/8 bg-white/5 p-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Game One</p>
              <h3 className="font-display text-3xl font-semibold text-white">Plinko</h3>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={5}
                step={5}
                value={plinkoStake}
                onChange={(event) => setPlinkoStake(Number(event.target.value))}
                className="w-24 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white outline-none transition focus:border-[#61f3a6]"
              />
              <button
                type="button"
                onClick={handleDropChip}
                className="rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-5 py-3 font-semibold text-[#07110f] disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isDropping}
              >
                {isDropping ? "Dropping..." : "Drop Chip"}
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-[28px] border border-white/8 bg-black/20 p-5">
            <div className="relative overflow-hidden rounded-[22px] bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_55%)] px-2 py-5">
              <div
                className={`absolute z-10 size-5 -translate-x-1/2 rounded-full bg-[linear-gradient(135deg,#ffe79d_0%,#f3c85c_100%)] shadow-[0_0_24px_rgba(243,200,92,0.55)] transition-[top,left,transform] duration-150 ease-out ${
                  isDropping ? "scale-100" : "scale-90"
                }`}
                style={{
                  top: `${ballPosition.top}%`,
                  left: `${ballPosition.left}%`,
                }}
              />
              <div className="flex flex-col items-center gap-3">
                {Array.from({ length: 7 }).map((_, rowIndex) => (
                  <div key={rowIndex} className="flex gap-3">
                    {Array.from({ length: rowIndex + 3 }).map((__, pegIndex) => {
                      const active = plinkoRows[rowIndex] === pegIndex % 2;
                      return (
                        <div
                          key={`${rowIndex}-${pegIndex}`}
                          className={`size-4 rounded-full ${
                            active ? "bg-[#bfff62] shadow-[0_0_20px_rgba(191,255,98,0.6)]" : "bg-white/18"
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-9 gap-2">
                {plinkoMultipliers.map((value, index) => (
                  <div
                    key={index}
                    className={`rounded-2xl px-2 py-3 text-center text-sm font-semibold transition ${
                      index === plinkoDrop ? "bg-[#bfff62] text-[#07110f]" : "bg-white/6 text-white/72"
                    }`}
                  >
                    {value}x
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-[22px] border border-white/8 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-white/40">Current Stake</p>
              <p className="mt-2 font-display text-2xl font-semibold text-white">{formatCurrency(plinkoStake)}</p>
            </div>
            <div className="rounded-[22px] border border-white/8 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-white/40">Result</p>
              <p className="mt-2 font-display text-2xl font-semibold text-white">{formatCurrency(plinkoWin)}</p>
            </div>
          </div>
        </section>

        <section id="spin" className="rounded-[28px] border border-white/8 bg-white/5 p-5">
          <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Game Two</p>
          <h3 className="mt-2 font-display text-3xl font-semibold text-white">Flex Spin</h3>
          <div className="mt-6 flex flex-col items-center gap-6">
            <div className="relative grid size-72 place-items-center rounded-full border border-white/8 bg-[conic-gradient(from_90deg,#61f3a6,#bfff62,#f3c85c,#61f3a6)] p-3">
              <div
                className="grid size-full place-items-center rounded-full border border-white/10 bg-[#091311] transition-transform duration-[1800ms] ease-out"
                style={{ transform: `rotate(${spinAngle}deg)` }}
              >
                <div className="grid grid-cols-2 gap-6 text-center">
                  {spinPrizes.map((prize) => (
                    <span key={prize.label} className="max-w-20 text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
                      {prize.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="absolute -top-3 h-0 w-0 border-x-[14px] border-b-[24px] border-x-transparent border-b-[#bfff62]" />
            </div>
            <button
              type="button"
              onClick={handleSpinWheel}
              className="rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-6 py-3 font-semibold text-[#07110f]"
            >
              Spin Wheel
            </button>
            <p className="rounded-full border border-white/8 bg-black/20 px-4 py-3 text-sm font-semibold text-white/75">
              {spinPrize}
            </p>
          </div>
        </section>

        <section id="mines" className="rounded-[28px] border border-white/8 bg-white/5 p-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Game Three</p>
              <h3 className="mt-2 font-display text-3xl font-semibold text-white">Mines</h3>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={5}
                step={5}
                value={minesStake}
                onChange={(event) => setMinesStake(Number(event.target.value))}
                className="w-24 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white outline-none transition focus:border-[#61f3a6]"
              />
              <button
                type="button"
                onClick={resetMinesBoard}
                className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm font-semibold text-white"
              >
                New Board
              </button>
            </div>
          </div>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">
            Every board hides fresh mines. Pick safe tiles to raise the multiplier, then cash out before you hit one.
          </p>

          <div className="mt-5 grid grid-cols-4 gap-3">
            {Array.from({ length: 20 }).map((_, index) => {
              const revealed = revealedTiles.includes(index);
              const isMine = mineTiles.includes(index);

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => revealTile(index)}
                  disabled={minesStatus !== "playing" && !revealed}
                  className={`aspect-square rounded-[20px] border text-sm font-semibold transition ${
                    revealed && isMine
                      ? "border-[#ff8b7f] bg-[#ff8b7f]/18 text-[#ff8b7f]"
                      : revealed
                        ? "border-[#bfff62] bg-[#bfff62] text-[#07110f]"
                        : "border-white/8 bg-black/20 text-white/70 hover:bg-white/10"
                  }`}
                >
                  {revealed ? (isMine ? "X" : "Safe") : index + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[22px] border border-white/8 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-white/40">Safe picks</p>
              <p className="mt-2 font-display text-2xl font-semibold text-white">{revealedTiles.filter((tile) => !mineTiles.includes(tile)).length}</p>
            </div>
            <div className="rounded-[22px] border border-white/8 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-white/40">Multiplier</p>
              <p className="mt-2 font-display text-2xl font-semibold text-white">{minesMultiplier.toFixed(2)}x</p>
            </div>
            <div className="rounded-[22px] border border-white/8 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-white/40">Cash Out</p>
              <p className="mt-2 font-display text-2xl font-semibold text-white">{formatCurrency(minesCashout)}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={cashOutMines}
              disabled={!revealedTiles.length || minesStatus !== "playing"}
              className="rounded-2xl bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] px-5 py-3 font-semibold text-[#07110f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cash Out Mines
            </button>
            <span
              className={`rounded-full px-4 py-3 text-sm font-semibold ${
                minesStatus === "won"
                  ? "bg-[#61f3a6]/12 text-[#61f3a6]"
                  : minesStatus === "lost"
                    ? "bg-[#ff8b7f]/12 text-[#ff8b7f]"
                    : "bg-white/6 text-white/70"
              }`}
            >
              {minesStatus === "playing"
                ? "Board live"
                : minesStatus === "won"
                  ? "Cashed out safely"
                  : "Mine hit"}
            </span>
          </div>
        </section>

        <section id="streak" className="rounded-[28px] border border-white/8 bg-white/5 p-5">
          <p className="text-[0.7rem] uppercase tracking-[0.2em] text-white/45">Game Four</p>
          <h3 className="mt-2 font-display text-3xl font-semibold text-white">Hot Streak</h3>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">
            Build a small streak by moving through four checkpoints. Each click pushes the meter one tier higher.
          </p>
          <div className="mt-5 rounded-full bg-black/20 p-2">
            <div
              className="h-4 rounded-full bg-[linear-gradient(135deg,#bfff62_0%,#61f3a6_100%)] transition-all duration-500"
              style={{ width: `${Math.min(streakStep, 4) * 25}%` }}
            />
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {["Hit opening spin", "Lock a board pick", "Clear safe mines", "Finish streak"].map((step, index) => (
              <button
                key={step}
                type="button"
                onClick={() => setStreakStep(index + 1)}
                className={`rounded-[22px] border px-4 py-4 text-left transition ${
                  streakStep > index
                    ? "border-[#61f3a6]/30 bg-[#61f3a6]/12"
                    : "border-white/8 bg-black/20 hover:bg-white/10"
                }`}
              >
                <p className="font-display text-lg font-semibold text-white">{step}</p>
                <p className="mt-2 text-sm leading-6 text-white/58">
                  {streakStep > index ? "Checkpoint complete." : "Tap to advance this streak tier."}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
