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
  markets: string[];
  wins: number;
  losses: number;
  earnings: number;
  country: string;
  registration: string;
}

const plans: PlanType[] = ["Free", "Starter", "Premium", "Elite"];
const statuses: UserStatus[] = ["Active", "Inactive", "Pending"];
const markets = ["Crypto", "Forex", "Stocks", "Indices", "Commodities"];
const countries = ["USA", "UK", "Canada", "Germany", "Spain", "Japan"];

export const mockUsers: User[] = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  email: `user${i + 1}@apextrade.io`,
  avatar: `https://i.pravatar.cc/150?img=${i + 1}`,
  plan: plans[i % 4],
  status: statuses[i % 3],
  strategies: Math.floor(Math.random() * 25),
  markets: markets.slice(0, (i % 3) + 1),
  wins: Math.floor(Math.random() * 300),
  losses: Math.floor(Math.random() * 150),
  earnings: Math.floor(Math.random() * 90000) + 2000,
  country: countries[i % 6],
  registration: `2024-0${(i % 9) + 1}-12`,
}));
