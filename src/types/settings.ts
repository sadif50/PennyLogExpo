export type Currency = "BDT" | "USD" | "EUR" | "GBP" | "INR" | "JPY";

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  BDT: "৳",
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
  JPY: "¥",
};

export interface Settings {
  monthlyBudget: number;
  depositBalance: number;
  lastUpdated: string;
  currentMonth: string; // Track which month the deposit balance is for (YYYY-MM format)
  currency: Currency; // User's preferred currency
}

export interface DepositTransaction {
  id: string;
  amount: number;
  date: string;
  note?: string;
}
