import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { ApiService } from "../services/apiService";
import { AuthService } from "../services/authService";
import { SyncService, SyncStatus } from "../services/syncService";
import { loadExpenses, saveExpenses } from "../storage/expenseStorage";
import { Expense, MonthlySummary, YearlySummary } from "../types/expense";
import {
  calculateMonthlySummary,
  calculateYearlySummary,
} from "../utils/calculations";
import { sortByDateDesc } from "../utils/date";

interface ExpenseContextType {
  expenses: Expense[];
  isLoading: boolean;
  syncStatus: SyncStatus;
  addExpense: (expense: Omit<Expense, "id" | "createdAt">) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  getMonthlySummary: (monthKey: string) => MonthlySummary;
  getYearlySummary: (year: number) => YearlySummary;
  refreshExpenses: () => Promise<void>;
  syncNow: () => Promise<void>;
  onAuthSuccess: () => Promise<void>;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isSyncing: false,
    lastSync: null,
    error: null,
  });

  const loadExpensesFromStorage = useCallback(async () => {
    try {
      setIsLoading(true);
      // Load from local storage first
      const localExpenses = await loadExpenses();
      const sorted = localExpenses.sort((a, b) =>
        sortByDateDesc(a.date, b.date),
      );
      setExpenses(sorted);

      const status = await SyncService.getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error("Failed to load expenses:", error);
      setExpenses([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpensesFromStorage();

    // Run auto-sync only on provider initialization.
    SyncService.autoSync()
      .then(async () => {
        const syncedExpenses = await loadExpenses();
        const sortedSynced = syncedExpenses.sort((a, b) =>
          sortByDateDesc(a.date, b.date),
        );
        setExpenses(sortedSynced);

        const updatedStatus = await SyncService.getSyncStatus();
        setSyncStatus(updatedStatus);
      })
      .catch((error) => {
        console.log("Auto-sync in background failed:", error.message);
      });
  }, [loadExpensesFromStorage]);

  const addExpense = useCallback(
    async (expenseData: Omit<Expense, "id" | "createdAt">) => {
      const currentUser = await AuthService.getUser();
      const newExpense: Expense = {
        ...expenseData,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        userId: currentUser?.id,
      };

      const updatedExpenses = [newExpense, ...expenses];
      setExpenses(updatedExpenses);

      try {
        await saveExpenses(updatedExpenses);

        ApiService.createExpense(newExpense).catch((error) => {
          console.log("Background sync failed:", error.message);
        });
      } catch (error) {
        console.error("Failed to save expense:", error);
        setExpenses(expenses);
        throw error;
      }
    },
    [expenses],
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      const updatedExpenses = expenses.filter((exp) => exp.id !== id);
      setExpenses(updatedExpenses);

      try {
        await saveExpenses(updatedExpenses);

        ApiService.deleteExpense(id).catch((error) => {
          console.log("Background delete sync failed:", error.message);
        });
      } catch (error) {
        console.error("Failed to delete expense:", error);
        setExpenses(expenses);
        throw error;
      }
    },
    [expenses],
  );

  const getMonthlySummary = useCallback(
    (monthKey: string): MonthlySummary => {
      return calculateMonthlySummary(expenses, monthKey);
    },
    [expenses],
  );

  const getYearlySummary = useCallback(
    (year: number): YearlySummary => {
      return calculateYearlySummary(expenses, year);
    },
    [expenses],
  );

  const refreshExpenses = useCallback(async () => {
    await loadExpensesFromStorage();
  }, [loadExpensesFromStorage]);

  const syncNow = useCallback(async () => {
    try {
      setSyncStatus((prev) => ({ ...prev, isSyncing: true }));
      const syncedExpenses = await SyncService.fullSync();

      const sorted = syncedExpenses.sort((a, b) =>
        sortByDateDesc(a.date, b.date),
      );

      setExpenses(sorted);

      const updatedStatus = await SyncService.getSyncStatus();
      setSyncStatus(updatedStatus);
    } catch (error) {
      console.error("Manual sync failed:", error);
      const status = await SyncService.getSyncStatus();
      setSyncStatus(status);
    }
  }, []);

  const onAuthSuccess = useCallback(async () => {
    console.log("🔄 Syncing expenses after authentication...");
    try {
      setIsLoading(true);

      const currentUser = await AuthService.getUser();
      if (!currentUser) {
        throw new Error("Authenticated user not found in local storage");
      }

      const localExpenses = await loadExpenses();
      const filteredLocalExpenses = localExpenses.filter((expense) => {
        const ownerId =
          expense.userId ??
          (expense as Expense & { user_id?: number }).user_id;
        return ownerId === currentUser.id;
      });

      if (filteredLocalExpenses.length !== localExpenses.length) {
        console.log(
          `🧹 Removed ${localExpenses.length - filteredLocalExpenses.length} local expenses not matching user ${currentUser.id}`,
        );
        await saveExpenses(filteredLocalExpenses);
      }

      const syncedExpenses = await SyncService.fullSync();
      const sorted = syncedExpenses.sort((a, b) =>
        sortByDateDesc(a.date, b.date),
      );
      setExpenses(sorted);

      const status = await SyncService.getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error("Auth sync failed:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: ExpenseContextType = {
    expenses,
    isLoading,
    syncStatus,
    addExpense,
    deleteExpense,
    getMonthlySummary,
    getYearlySummary,
    refreshExpenses,
    syncNow,
    onAuthSuccess,
  };

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
};

export const useExpenses = (): ExpenseContextType => {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error("useExpenses must be used within an ExpenseProvider");
  }
  return context;
};
