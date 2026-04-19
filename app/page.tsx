import { PicksBoard } from "@/components/picks-board";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <PicksBoard />
    </main>
  );
}
