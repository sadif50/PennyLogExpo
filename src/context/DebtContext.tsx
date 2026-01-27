/**
 * Debt Context
 * Global state management for debt transactions
 */

import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  autoSyncDebts,
  deleteDebtFromServer,
  settleDebtOnServer,
  syncDebts,
  syncSingleDebt,
} from "../services/debtSyncService";
import { loadDebts, saveDebts } from "../storage/debtStorage";
import {
  DebtSummary,
  DebtTransaction,
  NewDebtTransaction,
} from "../types/debt";
import {
  getDebtSummary,
  getOverdueDebts,
  sortDebtsByDate,
} from "../utils/debtCalculations";
import { useSettings } from "./SettingsContext";

interface DebtContextType {
  debts: DebtTransaction[];
  isLoading: boolean;

  // Actions
  addDebt: (debt: NewDebtTransaction) => Promise<void>;
  settleDebt: (id: string) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  refreshDebts: () => Promise<void>;
  forceSyncDebts: () => Promise<void>;

  // Computed values
  getPendingGiven: () => number;
  getPendingTaken: () => number;
  getNetDebt: () => number;
  getOverdueDebtsList: () => DebtTransaction[];
  getSummary: () => DebtSummary;
}

const DebtContext = createContext<DebtContextType | undefined>(undefined);

export const DebtProvider = ({ children }: { children: ReactNode }) => {
  const [debts, setDebts] = useState<DebtTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { adjustDepositBalance } = useSettings();

  // Load debts on mount
  useEffect(() => {
    loadDebtsFromStorage();
  }, []);

  /**
   * Load debts from AsyncStorage
   */
  const loadDebtsFromStorage = async () => {
    try {
      setIsLoading(true);

      // Load from storage first
      let loadedDebts = await loadDebts();
      let sortedDebts = sortDebtsByDate(loadedDebts);
      setDebts(sortedDebts);
      setIsLoading(false);

      // Try to auto-sync with server in background (respects 12-hour interval)
      autoSyncDebts()
        .then(async (result) => {
          if (result.success && result.syncedCount > 0) {
            console.log(`Auto-synced ${result.syncedCount} debts`);
            // Reload from storage after successful sync
            const refreshedDebts = await loadDebts();
            const sortedRefreshed = sortDebtsByDate(refreshedDebts);
            setDebts(sortedRefreshed);
          } else if (result.error) {
            console.log("Debt auto-sync skipped:", result.error);
          }
        })
        .catch((err) => console.log("Debt auto-sync error:", err));
    } catch (error) {
      console.error("Error loading debts:", error);
      setIsLoading(false);
    }
  };

  /**
   * Add a new debt transaction
   */
  const addDebt = async (newDebt: NewDebtTransaction): Promise<void> => {
    try {
      const debt: DebtTransaction = {
        ...newDebt,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        status: "PENDING",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedDebts = sortDebtsByDate([...debts, debt]);
      setDebts(updatedDebts);
      await saveDebts(updatedDebts);

      // Adjust deposit balance based on debt type
      if (debt.type === "GIVEN") {
        // Money given (lent out) - deduct from deposit
        await adjustDepositBalance(-debt.amount);
      } else if (debt.type === "TAKEN") {
        // Money taken (borrowed) - add to deposit
        await adjustDepositBalance(debt.amount);
      }

      // Sync to server in background
      syncSingleDebt(debt).catch((err) =>
        console.error("Background sync failed:", err),
      );
    } catch (error) {
      console.error("Error adding debt:", error);
      throw error;
    }
  };

  /**
   * Mark a debt as settled (returned/paid)
   */
  const settleDebt = async (id: string): Promise<void> => {
    try {
      // Find the debt to settle
      const debtToSettle = debts.find(
        (d) => d.id === id && d.status === "PENDING",
      );
      if (!debtToSettle) {
        throw new Error("Debt not found or already settled");
      }

      const updatedDebts = debts.map((debt) => {
        if (debt.id === id && debt.status === "PENDING") {
          return {
            ...debt,
            status: "SETTLED" as const,
            settledDate: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        }
        return debt;
      });

      setDebts(updatedDebts);
      await saveDebts(updatedDebts);

      // Adjust deposit balance when settled
      if (debtToSettle.type === "GIVEN") {
        // Money given is returned - add back to deposit
        await adjustDepositBalance(debtToSettle.amount);
      } else if (debtToSettle.type === "TAKEN") {
        // Money taken is paid back - deduct from deposit
        await adjustDepositBalance(-debtToSettle.amount);
      }

      // Sync to server in background
      settleDebtOnServer(id).catch((err) =>
        console.error("Background settle sync failed:", err),
      );
    } catch (error) {
      console.error("Error settling debt:", error);
      throw error;
    }
  };

  /**
   * Delete a debt transaction
   */
  const deleteDebt = async (id: string): Promise<void> => {
    try {
      // Find the debt to delete
      const debtToDelete = debts.find((debt) => debt.id === id);
      if (!debtToDelete) {
        throw new Error("Debt not found");
      }

      const updatedDebts = debts.filter((debt) => debt.id !== id);
      setDebts(updatedDebts);
      await saveDebts(updatedDebts);

      // Adjust deposit balance only if debt was PENDING
      if (debtToDelete.status === "PENDING") {
        if (debtToDelete.type === "GIVEN") {
          // Deleting GIVEN debt - money was deducted, now add it back
          await adjustDepositBalance(debtToDelete.amount);
        } else if (debtToDelete.type === "TAKEN") {
          // Deleting TAKEN debt - money was added, now deduct it back
          await adjustDepositBalance(-debtToDelete.amount);
        }
      }

      // Sync deletion to server in background
      deleteDebtFromServer(id).catch((err) =>
        console.error("Background delete sync failed:", err),
      );
    } catch (error) {
      console.error("Error deleting debt:", error);
      throw error;
    }
  };

  /**
   * Refresh debts from storage
   */
  const refreshDebts = async (): Promise<void> => {
    await loadDebtsFromStorage();
  };
  /**
   * Force sync debts with server (ignores 12-hour interval)
   */
  const forceSyncDebts = async (): Promise<void> => {
    try {
      const result = await syncDebts();
      if (result.success) {
        console.log(`Force synced ${result.syncedCount} debts`);
        // Reload from storage after successful sync
        const refreshedDebts = await loadDebts();
        const sortedRefreshed = sortDebtsByDate(refreshedDebts);
        setDebts(sortedRefreshed);
      } else {
        console.log("Force sync failed:", result.error);
      }
    } catch (error) {
      console.error("Force sync error:", error);
    }
  };
  /**
   * Get total pending money given (lent out)
   */
  const getPendingGiven = (): number => {
    return debts
      .filter((debt) => debt.type === "GIVEN" && debt.status === "PENDING")
      .reduce((sum, debt) => sum + debt.amount, 0);
  };

  /**
   * Get total pending money taken (borrowed)
   */
  const getPendingTaken = (): number => {
    return debts
      .filter((debt) => debt.type === "TAKEN" && debt.status === "PENDING")
      .reduce((sum, debt) => sum + debt.amount, 0);
  };

  /**
   * Get net debt balance
   */
  const getNetDebt = (): number => {
    return getPendingGiven() - getPendingTaken();
  };

  /**
   * Get list of overdue debts
   */
  const getOverdueDebtsList = (): DebtTransaction[] => {
    return getOverdueDebts(debts);
  };

  /**
   * Get comprehensive summary
   */
  const getSummary = (): DebtSummary => {
    return getDebtSummary(debts);
  };

  const value: DebtContextType = {
    debts,
    isLoading,
    addDebt,
    settleDebt,
    deleteDebt,
    refreshDebts,
    forceSyncDebts,
    getPendingGiven,
    getPendingTaken,
    getNetDebt,
    getOverdueDebtsList,
    getSummary,
  };

  return <DebtContext.Provider value={value}>{children}</DebtContext.Provider>;
};

/**
 * Hook to use the debt context
 */
export const useDebts = (): DebtContextType => {
  const context = useContext(DebtContext);
  if (context === undefined) {
    throw new Error("useDebts must be used within a DebtProvider");
  }
  return context;
};
