export type PlayerPick = {
  id: number;
  name: string;
  team: string;
  position: string;
  opponent: string;
  stat: "Points" | "Assists" | "Rebounds" | "Combo";
  category: "Scoring" | "Playmaking" | "Rebounding" | "Combo";
  line: number;
  trend: string;
  direction: "up" | "down";
  tag: string;
};

export const basketballCategories = ["All", "Scoring", "Playmaking", "Rebounding", "Combo"] as const;
export const schoolBetCategories = ["School", "Lunch", "Class", "Sports", "Random"] as const;

export const navItems = [
  { href: "/", label: "Lobby" },
  { href: "/picks", label: "Picks" },
  { href: "/games", label: "Arena" },
  { href: "/promos", label: "Promos" },
  { href: "/profile", label: "Profile" },
];

export const featuredGames = [
  {
    status: "Live",
    teams: "LAL vs OKC",
    time: "8:00 PM PT",
    note: "Shai and Luka props are getting most of the action.",
  },
  {
    status: "Next",
    teams: "BOS vs MIL",
    time: "8:30 PM PT",
    note: "Star-forward matchup with strong rebound and combo value.",
  },
  {
    status: "Later",
    teams: "DEN vs MIN",
    time: "9:00 PM PT",
    note: "Big man board is stacked with combo and rebounding lines.",
  },
  {
    status: "Late",
    teams: "NYK vs PHI",
    time: "9:30 PM PT",
    note: "Guard-heavy slate for assist ladders and late sweat entries.",
  },
];

export const nbaPlayers: PlayerPick[] = [
  {
    id: 1,
    name: "Luka Doncic",
    team: "LAL",
    position: "G",
    opponent: "vs OKC",
    stat: "Points",
    category: "Scoring",
    line: 31.5,
    trend: "+3.2 last 5",
    direction: "up",
    tag: "Featured",
  },
  {
    id: 2,
    name: "LeBron James",
    team: "LAL",
    position: "F",
    opponent: "vs OKC",
    stat: "Assists",
    category: "Playmaking",
    line: 8.5,
    trend: "+1.1 last 5",
    direction: "up",
    tag: "Popular",
  },
  {
    id: 3,
    name: "Shai Gilgeous-Alexander",
    team: "OKC",
    position: "G",
    opponent: "@ LAL",
    stat: "Points",
    category: "Scoring",
    line: 32.5,
    trend: "+2.7 last 5",
    direction: "up",
    tag: "Hot",
  },
  {
    id: 4,
    name: "Jayson Tatum",
    team: "BOS",
    position: "F",
    opponent: "vs MIL",
    stat: "Rebounds",
    category: "Rebounding",
    line: 8.5,
    trend: "-0.3 last 5",
    direction: "down",
    tag: "Board Edge",
  },
  {
    id: 5,
    name: "Giannis Antetokounmpo",
    team: "MIL",
    position: "F",
    opponent: "@ BOS",
    stat: "Points",
    category: "Scoring",
    line: 30.5,
    trend: "+1.9 last 5",
    direction: "up",
    tag: "Boosted",
  },
  {
    id: 6,
    name: "Nikola Jokic",
    team: "DEN",
    position: "C",
    opponent: "vs MIN",
    stat: "Combo",
    category: "Combo",
    line: 47.5,
    trend: "+4.4 last 5",
    direction: "up",
    tag: "Triple Threat",
  },
  {
    id: 7,
    name: "Anthony Edwards",
    team: "MIN",
    position: "G",
    opponent: "@ DEN",
    stat: "Points",
    category: "Scoring",
    line: 28.5,
    trend: "+0.8 last 5",
    direction: "up",
    tag: "Clutch",
  },
  {
    id: 8,
    name: "Jalen Brunson",
    team: "NYK",
    position: "G",
    opponent: "vs PHI",
    stat: "Assists",
    category: "Playmaking",
    line: 7.5,
    trend: "+0.9 last 5",
    direction: "up",
    tag: "Guard Play",
  },
];

export const sports = ["NBA", "WNBA", "NFL"];
export const statFilters = ["All", "Points", "Assists", "Rebounds", "Combo"];
export const depositPresets = [10, 25, 50, 100, 250];

export const arcadeGames = [
  {
    title: "Plinko",
    description: "Drop chips between entries and chase instant bonus cash.",
    reward: "Up to $100",
    href: "/games#plinko",
  },
  {
    title: "Flex Spin",
    description: "Spin a wheel for boosts, protected entries, and bonus slips.",
    reward: "Up to 2x",
    href: "/games#spin",
  },
  {
    title: "Mines",
    description: "Pick safe tiles, avoid hidden mines, and cash out before the board flips on you.",
    reward: "Rising multiplier",
    href: "/games#mines",
  },
  {
    title: "Hot Streak",
    description: "Chain fast wins to unlock bigger lobby multipliers.",
    reward: "5 streak tiers",
    href: "/games#streak",
  },
];

export const activityItems = [
  { text: "Mia built a 4-pick Flex card around Luka and Jokic.", time: "18 seconds ago" },
  { text: "Chris hit Plinko and unlocked a protected Power Play entry.", time: "1 minute ago" },
  { text: "Devon added funds and grabbed the Giannis Points discount.", time: "2 minutes ago" },
  { text: "Kayla stacked Shai Points with Brunson Assists for a late sweat.", time: "3 minutes ago" },
];

export const promos = [
  { badge: "2x", title: "Luka Launch Boost", copy: "More payout on Luka Points for your first card tonight." },
  { badge: "$", title: "Happy Hour Deposit", copy: "Add funds and unlock a demo-only bonus ticket visual." },
  { badge: "P", title: "Protected Plinko", copy: "Play Plinko before lock and get one arcade retry." },
];
