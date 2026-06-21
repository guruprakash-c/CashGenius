export interface User {
  email: string;
  verified: boolean;
  registeredAt?: string;
}

export interface Expense {
  id: string;
  email: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface Savings {
  id: string;
  email: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface RateLimitData {
  limit: number;
  remaining: number;
  reset: number;
}

export interface TestResult {
  suite: string;
  timestamp: string;
  coveragePercentage: number;
  tests: Array<{
    name: string;
    status: string;
  }>;
}

export type PeriodType = "3months" | "6months" | "1year" | "lastyear";

export const EXPENSE_CATEGORIES = [
  "Food",
  "Utilities",
  "Rent",
  "Entertainment",
  "Transit",
  "SaaS",
  "Healthcare",
  "Others"
];

export const SAVINGS_CATEGORIES = [
  "Salary Savings",
  "Investment Deposits",
  "Emergency Fund",
  "Cash Stash",
  "Retirement Fund",
  "Crypto Hold",
  "Others"
];
