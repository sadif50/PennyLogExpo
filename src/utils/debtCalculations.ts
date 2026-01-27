/**
 * Debt Calculation Utilities
 * Business logic for debt transactions
 */

import dayjs from "dayjs";
import { DebtSummary, DebtTransaction } from "../types/debt";

/**
 * Calculate total pending money given (lent out)
 */
export const calculatePendingGiven = (debts: DebtTransaction[]): number => {
  return debts
    .filter((debt) => debt.type === "GIVEN" && debt.status === "PENDING")
    .reduce((sum, debt) => sum + debt.amount, 0);
};

/**
 * Calculate total pending money taken (borrowed)
 */
export const calculatePendingTaken = (debts: DebtTransaction[]): number => {
  return debts
    .filter((debt) => debt.type === "TAKEN" && debt.status === "PENDING")
    .reduce((sum, debt) => sum + debt.amount, 0);
};

/**
 * Calculate total settled money given (returned)
 */
export const calculateSettledGiven = (debts: DebtTransaction[]): number => {
  return debts
    .filter((debt) => debt.type === "GIVEN" && debt.status === "SETTLED")
    .reduce((sum, debt) => sum + debt.amount, 0);
};

/**
 * Calculate total settled money taken (paid back)
 */
export const calculateSettledTaken = (debts: DebtTransaction[]): number => {
  return debts
    .filter((debt) => debt.type === "TAKEN" && debt.status === "SETTLED")
    .reduce((sum, debt) => sum + debt.amount, 0);
};

/**
 * Calculate net debt balance (money given - money taken)
 */
export const calculateNetDebt = (debts: DebtTransaction[]): number => {
  const pendingGiven = calculatePendingGiven(debts);
  const pendingTaken = calculatePendingTaken(debts);
  return pendingGiven - pendingTaken;
};

/**
 * Get overdue debts (past due date and still pending)
 */
export const getOverdueDebts = (
  debts: DebtTransaction[],
): DebtTransaction[] => {
  const today = dayjs();
  return debts.filter((debt) => {
    if (debt.status !== "PENDING" || !debt.dueDate) {
      return false;
    }
    return dayjs(debt.dueDate).isBefore(today, "day");
  });
};

/**
 * Get comprehensive debt summary
 */
export const getDebtSummary = (debts: DebtTransaction[]): DebtSummary => {
  return {
    totalPendingGiven: calculatePendingGiven(debts),
    totalPendingTaken: calculatePendingTaken(debts),
    totalSettledGiven: calculateSettledGiven(debts),
    totalSettledTaken: calculateSettledTaken(debts),
    netDebt: calculateNetDebt(debts),
    overdueCount: getOverdueDebts(debts).length,
  };
};

/**
 * Filter debts by type
 */
export const filterDebtsByType = (
  debts: DebtTransaction[],
  type: "GIVEN" | "TAKEN",
): DebtTransaction[] => {
  return debts.filter((debt) => debt.type === type);
};

/**
 * Filter debts by status
 */
export const filterDebtsByStatus = (
  debts: DebtTransaction[],
  status: "PENDING" | "SETTLED",
): DebtTransaction[] => {
  return debts.filter((debt) => debt.status === status);
};

/**
 * Sort debts by date (newest first)
 */
export const sortDebtsByDate = (
  debts: DebtTransaction[],
): DebtTransaction[] => {
  return [...debts].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
};

/**
 * Check if a debt is overdue
 */
export const isDebtOverdue = (debt: DebtTransaction): boolean => {
  if (debt.status !== "PENDING" || !debt.dueDate) {
    return false;
  }
  return dayjs(debt.dueDate).isBefore(dayjs(), "day");
};
