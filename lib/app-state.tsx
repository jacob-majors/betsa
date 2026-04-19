"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useUser } from "@clerk/nextjs";

type GameSource = "sportsbook" | "custom_school" | "plinko" | "mines" | "spin" | "wallet";
type BetStatus = "pending" | "cashed_out" | "lost";

export type SavedPick = {
  id: number;
  name: string;
  team: string;
  stat: string;
  line: number;
  selection: "more" | "less";
};

export type BetRecord = {
  id: string;
  userId: string;
  displayName: string;
  source: "sportsbook" | "custom_school";
  createdAt: string;
  stake: number;
  projectedPayout: number;
  status: BetStatus;
  settledAt?: string;
  settledAmount?: number;
  mode?: "flex" | "power";
  picks?: SavedPick[];
  title: string;
  category: string;
  details: string;
};

export type TransactionRecord = {
  id: string;
  source: GameSource;
  type: "deposit" | "result";
  net: number;
  label: string;
  createdAt: string;
};

type UserLedger = {
  displayName: string;
  balance: number;
  bets: BetRecord[];
  transactions: TransactionRecord[];
};

type PersistedState = {
  adminUserId: string | null;
  users: Record<string, UserLedger>;
};

type AppStateValue = {
  balance: number;
  bets: BetRecord[];
  transactions: TransactionRecord[];
  isAdmin: boolean;
  allBets: BetRecord[];
  addFunds: (amount: number) => void;
  placeSportsbookBet: (input: {
    picks: SavedPick[];
    stake: number;
    mode: "flex" | "power";
    projectedPayout: number;
    category: string;
  }) => { ok: boolean; message?: string };
  createCustomBet: (input: {
    title: string;
    category: string;
    details: string;
    stake: number;
    projectedPayout: number;
  }) => { ok: boolean; message?: string };
  recordGameResult: (input: {
    source: Exclude<GameSource, "sportsbook" | "custom_school" | "wallet">;
    stake: number;
    payout: number;
    label: string;
  }) => void;
  settleBet: (betId: string, outcome: "cashout" | "loss", payout?: number) => void;
  currentUserLabel: string;
};

const STORAGE_KEY = "greenlight-picks-state-v3";
const DEFAULT_BALANCE = 125;

const AppStateContext = createContext<AppStateValue | null>(null);

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
}

function getDefaultUser(displayName: string): UserLedger {
  return {
    displayName,
    balance: DEFAULT_BALANCE,
    bets: [],
    transactions: [],
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const currentUserId = user?.id ?? "guest";
  const currentUserLabel =
    user?.fullName || user?.username || user?.primaryEmailAddress?.emailAddress || "Guest";

  const [store, setStore] = useState<PersistedState>(() => {
    if (typeof window === "undefined") {
      return {
        adminUserId: null,
        users: { guest: getDefaultUser("Guest") },
      };
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        adminUserId: null,
        users: { guest: getDefaultUser("Guest") },
      };
    }

    try {
      return JSON.parse(raw) as PersistedState;
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      return {
        adminUserId: null,
        users: { guest: getDefaultUser("Guest") },
      };
    }
  });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }, [store]);

  const effectiveAdminUserId = store.adminUserId ?? (currentUserId !== "guest" ? currentUserId : null);
  const currentUserLedger = store.users[currentUserId]
    ? { ...store.users[currentUserId], displayName: currentUserLabel }
    : getDefaultUser(currentUserLabel);

  const value = useMemo<AppStateValue>(() => {
    const allBets = Object.values(store.users)
      .flatMap((entry) => entry.bets)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

    function ensureAdmin(current: PersistedState) {
      return current.adminUserId ?? (currentUserId !== "guest" ? currentUserId : current.adminUserId);
    }

    function recordBet(current: PersistedState, bet: BetRecord) {
      const ledger = current.users[currentUserId] ?? getDefaultUser(currentUserLabel);
      return {
        ...current,
        adminUserId: ensureAdmin(current),
        users: {
          ...current.users,
          [currentUserId]: {
            ...ledger,
            displayName: currentUserLabel,
            balance: ledger.balance - bet.stake,
            bets: [bet, ...ledger.bets],
          },
        },
      };
    }

    return {
      balance: currentUserLedger.balance,
      bets: [...currentUserLedger.bets].sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
      transactions: [...currentUserLedger.transactions].sort(
        (left, right) => right.createdAt.localeCompare(left.createdAt),
      ),
      isAdmin: effectiveAdminUserId === currentUserId,
      allBets,
      currentUserLabel,
      addFunds(amount) {
        if (!amount || amount < 1) return;

        setStore((current) => {
          const ledger = current.users[currentUserId] ?? getDefaultUser(currentUserLabel);
          return {
            ...current,
            adminUserId: ensureAdmin(current),
            users: {
              ...current.users,
              [currentUserId]: {
                ...ledger,
                displayName: currentUserLabel,
                balance: ledger.balance + amount,
                transactions: [
                  {
                    id: makeId("deposit"),
                    source: "wallet",
                    type: "deposit",
                    net: amount,
                    label: "Wallet deposit",
                    createdAt: new Date().toISOString(),
                  },
                  ...ledger.transactions,
                ],
              },
            },
          };
        });
      },
      placeSportsbookBet(input) {
        if (input.picks.length < 2) return { ok: false, message: "Pick at least two players first." };
        if (input.stake <= 0) return { ok: false, message: "Enter a valid stake." };

        const ledger = store.users[currentUserId] ?? getDefaultUser(currentUserLabel);
        if (ledger.balance < input.stake) return { ok: false, message: "Not enough balance. Add funds first." };

        setStore((current) =>
          recordBet(current, {
            id: makeId("bet"),
            userId: currentUserId,
            displayName: currentUserLabel,
            source: "sportsbook",
            createdAt: new Date().toISOString(),
            stake: input.stake,
            projectedPayout: input.projectedPayout,
            status: "pending",
            mode: input.mode,
            picks: input.picks,
            title: `${input.picks.length}-pick ${input.mode === "flex" ? "Flex" : "Power"} Card`,
            category: input.category,
            details: input.picks
              .map((pick) => `${pick.name} ${pick.selection.toUpperCase()} ${pick.line} ${pick.stat}`)
              .join(" • "),
          }),
        );

        return { ok: true };
      },
      createCustomBet(input) {
        if (!input.title.trim()) return { ok: false, message: "Add a title for the custom bet." };
        if (!input.details.trim()) return { ok: false, message: "Add details so people know the bet." };
        if (input.stake <= 0) return { ok: false, message: "Enter a valid stake." };

        const ledger = store.users[currentUserId] ?? getDefaultUser(currentUserLabel);
        if (ledger.balance < input.stake) return { ok: false, message: "Not enough balance. Add funds first." };

        setStore((current) =>
          recordBet(current, {
            id: makeId("custom"),
            userId: currentUserId,
            displayName: currentUserLabel,
            source: "custom_school",
            createdAt: new Date().toISOString(),
            stake: input.stake,
            projectedPayout: input.projectedPayout,
            status: "pending",
            title: input.title.trim(),
            category: input.category,
            details: input.details.trim(),
          }),
        );

        return { ok: true };
      },
      recordGameResult(input) {
        const net = input.payout - input.stake;
        setStore((current) => {
          const ledger = current.users[currentUserId] ?? getDefaultUser(currentUserLabel);
          return {
            ...current,
            adminUserId: ensureAdmin(current),
            users: {
              ...current.users,
              [currentUserId]: {
                ...ledger,
                displayName: currentUserLabel,
                balance: ledger.balance + net,
                transactions: [
                  {
                    id: makeId("txn"),
                    source: input.source,
                    type: "result",
                    net,
                    label: input.label,
                    createdAt: new Date().toISOString(),
                  },
                  ...ledger.transactions,
                ],
              },
            },
          };
        });
      },
      settleBet(betId, outcome, payout = 0) {
        setStore((current) => {
          const ownerEntry = Object.entries(current.users).find(([, ledger]) =>
            ledger.bets.some((bet) => bet.id === betId),
          );
          if (!ownerEntry) return current;

          const [ownerId, ownerLedger] = ownerEntry;
          const targetBet = ownerLedger.bets.find((bet) => bet.id === betId);
          if (!targetBet || targetBet.status !== "pending") return current;

          const settledAmount = outcome === "cashout" ? payout : 0;
          const transactionNet = outcome === "cashout" ? settledAmount - targetBet.stake : -targetBet.stake;

          return {
            ...current,
            users: {
              ...current.users,
              [ownerId]: {
                ...ownerLedger,
                balance: ownerLedger.balance + settledAmount,
                bets: ownerLedger.bets.map((bet) =>
                  bet.id === betId
                    ? {
                        ...bet,
                        status: outcome === "cashout" ? "cashed_out" : "lost",
                        settledAt: new Date().toISOString(),
                        settledAmount,
                      }
                    : bet,
                ),
                transactions: [
                  {
                    id: makeId("settle"),
                    source: targetBet.source,
                    type: "result",
                    net: transactionNet,
                    label:
                      outcome === "cashout"
                        ? `Admin cashed out ${targetBet.displayName}'s ${targetBet.title}`
                        : `Admin marked ${targetBet.displayName}'s ${targetBet.title} as lost`,
                    createdAt: new Date().toISOString(),
                  },
                  ...ownerLedger.transactions,
                ],
              },
            },
          };
        });
      },
    };
  }, [currentUserId, currentUserLabel, currentUserLedger.balance, currentUserLedger.bets, currentUserLedger.transactions, effectiveAdminUserId, store]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState must be used within AppStateProvider");
  return value;
}
