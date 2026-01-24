import {
  Category,
  CategoryTotal,
  Expense,
  MonthlySummary,
  YearlySummary,
} from "../types/expense";
import { CATEGORIES } from "./constants";
import {
  getAllMonthsInYear,
  getMonthKey,
  getYear,
  isInMonth,
  isInYear,
} from "./date";

const createEmptyCategoryMap = (): Record<Category, number> => {
  return CATEGORIES.reduce(
    (acc, category) => {
      acc[category] = 0;
      return acc;
    },
    {} as Record<Category, number>,
  );
};

export const calculateMonthlySummary = (
  expenses: Expense[],
  monthKey: string,
): MonthlySummary => {
  const monthExpenses = expenses.filter((exp) => isInMonth(exp.date, monthKey));

  const byCategory = createEmptyCategoryMap();
  let total = 0;

  monthExpenses.forEach((expense) => {
    byCategory[expense.category] += expense.amount;
    total += expense.amount;
  });

  return {
    month: monthKey,
    total,
    byCategory,
    count: monthExpenses.length,
  };
};

export const calculateYearlySummary = (
  expenses: Expense[],
  year: number,
): YearlySummary => {
  const yearExpenses = expenses.filter((exp) => isInYear(exp.date, year));

  const byCategory = createEmptyCategoryMap();
  let total = 0;

  yearExpenses.forEach((expense) => {
    byCategory[expense.category] += expense.amount;
    total += expense.amount;
  });

  return {
    year,
    total,
    byCategory,
    count: yearExpenses.length,
  };
};

export const getCategoryTotals = (
  byCategory: Record<Category, number>,
  total: number,
): CategoryTotal[] => {
  return CATEGORIES.map((category) => ({
    category,
    amount: byCategory[category],
    percentage: total > 0 ? (byCategory[category] / total) * 100 : 0,
  }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
};

export const getMonthlyTotalsForYear = (
  expenses: Expense[],
  year: number,
): { month: string; total: number }[] => {
  const months = getAllMonthsInYear(year);
  return months.map((monthKey) => {
    const summary = calculateMonthlySummary(expenses, monthKey);
    return {
      month: monthKey,
      total: summary.total,
    };
  });
};

export const formatCurrency = (
  amount: number,
  currencySymbol: string = "৳",
): string => {
  const formatted = amount.toFixed(2);
  // Remove .00 if the decimal part is zero
  const cleanFormatted = formatted.endsWith(".00")
    ? formatted.slice(0, -3)
    : formatted;
  return `${currencySymbol}${cleanFormatted}`;
};

export const getUniqueMonths = (expenses: Expense[]): string[] => {
  const monthSet = new Set<string>();
  expenses.forEach((exp) => {
    monthSet.add(getMonthKey(exp.date));
  });
  return Array.from(monthSet).sort().reverse();
};

export const getUniqueYears = (expenses: Expense[]): number[] => {
  const yearSet = new Set<number>();
  expenses.forEach((exp) => {
    yearSet.add(getYear(exp.date));
  });
  return Array.from(yearSet).sort().reverse();
};

export const calculateTotalForPeriod = (
  expenses: Expense[],
  filterFn: (date: string) => boolean,
): number => {
  return expenses
    .filter((exp) => filterFn(exp.date))
    .reduce((sum, exp) => sum + exp.amount, 0);
};
