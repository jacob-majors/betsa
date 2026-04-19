import { PicksBoard } from "@/components/picks-board";

export default function PicksPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-[30px] border border-white/8 bg-white/5 p-6">
        <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[#61f3a6]">Picks</p>
        <h2 className="mt-3 font-display text-5xl font-semibold text-white">Full board view</h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-white/62">
          This route keeps the whole player board front and center, with the same working slip builder and filters as the lobby.
        </p>
      </section>
      <PicksBoard fullPage />
    </main>
  );
}
