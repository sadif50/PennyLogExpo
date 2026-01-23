export interface Settings {
  monthlyBudget: number;
  depositBalance: number;
  lastUpdated: string;
  currentMonth: string; // Track which month the deposit balance is for (YYYY-MM format)
}

export interface DepositTransaction {
  id: string;
  amount: number;
  date: string;
  note?: string;
}
