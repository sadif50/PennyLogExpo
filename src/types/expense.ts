export type Category =
  | "Food"
  | "Groceries"
  | "Transport"
  | "Rent"
  | "Bills"
  | "Shopping"
  | "Medicine"
  | "Health"
  | "Education"
  | "Entertainment"
  | "Donation"
  | "Essentials"
  | "Others";

export interface Expense {
  id: string;
  userId?: number;
  title: string;
  amount: number;
  category: Category;
  date: string; // ISO format
  note?: string;
  createdAt: string; // ISO format
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  total: number;
  byCategory: Record<Category, number>;
  count: number;
}

export interface YearlySummary {
  year: number;
  total: number;
  byCategory: Record<Category, number>;
  count: number;
}

export interface CategoryTotal {
  category: Category;
  amount: number;
  percentage: number;
}
