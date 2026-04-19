import { GamesArena } from "@/components/games-arena";

export default function GamesPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <GamesArena />
    </main>
  );
}
