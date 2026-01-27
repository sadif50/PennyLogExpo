/**
 * Debt Context
 * Global state management for debt transactions
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DebtTransaction, NewDebtTransaction, DebtSummary } from '../types/debt';
import { saveDebts, loadDebts } from '../storage/debtStorage';
import { getDebtSummary, getOverdueDebts, sortDebtsByDate } from '../utils/debtCalculations';
import { syncDebts, syncSingleDebt, deleteDebtFromServer, settleDebtOnServer } from '../services/debtSyncService';

interface DebtContextType {
  debts: DebtTransaction[];
  isLoading: boolean;
  
  // Actions
  addDebt: (debt: NewDebtTransaction) => Promise<void>;
  settleDebt: (id: string) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  refreshDebts: () => Promise<void>;
  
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
      
      // Try to sync with server first
      await syncDebts();
      
      // Load from storage (will have synced data if online)
      const loadedDebts = await loadDebts();
      const sortedDebts = sortDebtsByDate(loadedDebts);
      setDebts(sortedDebts);
    } catch (error) {
      console.error('Error loading debts:', error);
    } finally {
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
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedDebts = sortDebtsByDate([...debts, debt]);
      setDebts(updatedDebts);
      await saveDebts(updatedDebts);
      
      // Sync to server in background
      syncSingleDebt(debt).catch(err => console.error('Background sync failed:', err));
    } catch (error) {
      console.error('Error adding debt:', error);
      throw error;
    }
  };

  /**
   * Mark a debt as settled (returned/paid)
   */
  const settleDebt = async (id: string): Promise<void> => {
    try {
      const updatedDebts = debts.map(debt => {
        if (debt.id === id && debt.status === 'PENDING') {
          return {
            ...debt,
            status: 'SETTLED' as const,
            settledDate: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        }
        return debt;
      });

      setDebts(updatedDebts);
      await saveDebts(updatedDebts);
      
      // Sync to server in background
      settleDebtOnServer(id).catch(err => console.error('Background settle sync failed:', err));
    } catch (error) {
      console.error('Error settling debt:', error);
      throw error;
    }
  };

  /**
   * Delete a debt transaction
   */
  const deleteDebt = async (id: string): Promise<void> => {
    try {
      const updatedDebts = debts.filter(debt => debt.id !== id);
      setDebts(updatedDebts);
      await saveDebts(updatedDebts);
      
      // Sync deletion to server in background
      deleteDebtFromServer(id).catch(err => console.error('Background delete sync failed:', err));
    } catch (error) {
      console.error('Error deleting debt:', error);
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
   * Get total pending money given (lent out)
   */
  const getPendingGiven = (): number => {
    return debts
      .filter(debt => debt.type === 'GIVEN' && debt.status === 'PENDING')
      .reduce((sum, debt) => sum + debt.amount, 0);
  };

  /**
   * Get total pending money taken (borrowed)
   */
  const getPendingTaken = (): number => {
    return debts
      .filter(debt => debt.type === 'TAKEN' && debt.status === 'PENDING')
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
    throw new Error('useDebts must be used within a DebtProvider');
  }
  return context;
};
