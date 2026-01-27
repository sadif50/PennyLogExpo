/**
 * Debt Transaction Types
 * Handles money given (lent) and money taken (borrowed) transactions
 */

export type DebtType = "GIVEN" | "TAKEN";
export type DebtStatus = "PENDING" | "SETTLED";

export interface DebtTransaction {
  id: string; // Unique identifier
  type: DebtType; // Money given (lent) or taken (borrowed)
  amount: number; // Transaction amount
  personName: string; // Name of the other person
  date: string; // ISO date string (when transaction occurred)
  dueDate?: string; // Optional: ISO date string (when payment is expected)
  status: DebtStatus; // Transaction status
  note?: string; // Optional description/reason
  settledDate?: string; // ISO date string (when marked as returned/paid)
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

// For creating new debt transactions (omit auto-generated fields)
export type NewDebtTransaction = Omit<
  DebtTransaction,
  "id" | "createdAt" | "updatedAt" | "status" | "settledDate"
>;

// Summary statistics
export interface DebtSummary {
  totalPendingGiven: number; // Total money lent out (pending)
  totalPendingTaken: number; // Total money borrowed (pending)
  totalSettledGiven: number; // Total money returned
  totalSettledTaken: number; // Total money paid back
  netDebt: number; // Net balance (given - taken)
  overdueCount: number; // Number of overdue debts
}
