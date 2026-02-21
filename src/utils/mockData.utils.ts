// mockUsers.ts
export type UserStatus = "Active" | "Inactive" | "Pending";
export type PlanType = "Free" | "Starter" | "Premium" | "Elite";

export interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
  plan: PlanType;
  status: UserStatus;
  strategies: number;
  strategyList: string[];
  markets: string[];
  wins: number;
  losses: number;
  mostLoggedMarket: string;
  paidEarning: number;
  referralEarning: number;
  country: string;
  registration: string;
}

const plans: PlanType[] = ["Free", "Starter", "Premium", "Elite"];
const statuses: UserStatus[] = ["Active", "Inactive", "Pending"];
const markets = ["USD/JPY", "GBP/USD", "XAUUSD", "EUR/USD", "GBP/JPY"];
const countries = ["USA", "UK", "Canada", "Germany", "Spain", "Japan"];

const strategyPool = [
  "SMC",
  "TREND LINE",
  "FLAG PATTERN",
  "DOUBLE TOP",
  "DOUBLE BOTTOM",
  "HEAD & SHOULDERS",
];

export const mockUsers: User[] = Array.from({ length: 1000 }, (_, i) => {
  const randomStrategies = strategyPool.slice(
    0,
    Math.floor(Math.random() * strategyPool.length) + 1
  );

  return {
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@apextrade.io`,
    avatar: `https://i.pravatar.cc/150?img=${(i % 70) + 1}`,
    plan: plans[i % 4],
    status: statuses[i % 3],
    strategies: randomStrategies.length,
    strategyList: randomStrategies,
    markets: markets.slice(0, (i % 3) + 1),
    wins: Math.floor(Math.random() * 300),
    losses: Math.floor(Math.random() * 150),
    mostLoggedMarket: markets[i % markets.length],
    paidEarning: Math.floor(Math.random() * 90000) + 2000,
    referralEarning: Math.floor(Math.random() * 40000),
    country: countries[i % 6],
    registration: `2024-0${(i % 9) + 1}-12`,
  };
});

// // mockUsers.ts
// export type UserStatus = "Active" | "Inactive" | "Pending";
// export type PlanType = "Free" | "Starter" | "Premium" | "Elite";

// export interface User {
//   id: number;
//   name: string;
//   email: string;
//   avatar: string;
//   plan: PlanType;
//   status: UserStatus;
//   strategies: number;
//   markets: string[];
//   wins: number;
//   losses: number;
//   earnings: number;
//   country: string;
//   registration: string;
// }

// const plans: PlanType[] = ["Free", "Starter", "Premium", "Elite"];
// const statuses: UserStatus[] = ["Active", "Inactive", "Pending"];
// const markets = ["USD/JPY", "GBP/USD", "XAUUD", "EUR/USD", "GPB/JPY"];
// const countries = ["USA", "UK", "Canada", "Germany", "Spain", "Japan"];

// export const mockUsers: User[] = Array.from({ length: 30 }, (_, i) => ({
//   id: i + 1,
//   name: `User ${i + 1}`,
//   email: `user${i + 1}@apextrade.io`,
//   avatar: `https://i.pravatar.cc/150?img=${i + 1}`,
//   plan: plans[i % 4],
//   status: statuses[i % 3],
//   strategies: Math.floor(Math.random() * 25),
//   markets: markets.slice(0, (i % 3) + 1),
//   wins: Math.floor(Math.random() * 300),
//   losses: Math.floor(Math.random() * 150),
//   earnings: Math.floor(Math.random() * 90000) + 2000,
//   country: countries[i % 6],
//   registration: `2024-0${(i % 9) + 1}-12`,
// }));
