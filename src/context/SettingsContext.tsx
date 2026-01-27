import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  addToDepositBalance,
  autoSyncSettings,
  loadSettings,
  rolloverToNewMonth,
  setDepositBalance,
  syncSettingsFromServer,
  updateCurrency as updateCurrencyStorage,
  updateMonthlyBudget,
} from "../storage/settingsStorage";
import { Currency, Settings } from "../types/settings";

interface SettingsContextType {
  settings: Settings;
  isLoading: boolean;
  updateBudget: (budget: number) => Promise<void>;
  addDeposit: (amount: number) => Promise<void>;
  setDeposit: (balance: number) => Promise<void>;
  adjustDepositBalance: (amount: number) => Promise<void>;
  updateCurrency: (currency: Currency) => Promise<void>;
  refreshSettings: () => Promise<void>;
  checkAndRolloverMonth: (
    currentMonth: string,
    lastMonthRemainingBalance: number,
  ) => Promise<void>;
  syncFromServer: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<Settings>({
    monthlyBudget: 0,
    depositBalance: 0,
    lastUpdated: new Date().toISOString(),
    currentMonth: new Date().toISOString().slice(0, 7),
    currency: "BDT",
  });
  const [isLoading, setIsLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      const loadedSettings = await loadSettings();
      setSettings(loadedSettings);
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const syncFromServer = useCallback(async () => {
    try {
      const serverSettings = await syncSettingsFromServer();
      setSettings(serverSettings);
      return serverSettings;
    } catch (error) {
      console.error("Failed to sync settings from server:", error);
      throw error;
    }
  }, []);

  useEffect(() => {
    const initializeSettings = async () => {
      try {
        setIsLoading(true);

        // Try to auto-sync from server first (respects 12-hour interval)
        try {
          const serverSettings = await autoSyncSettings();
          setSettings(serverSettings);
          console.log("Settings initialized with auto-sync");
        } catch (syncError) {
          console.log("Auto-sync failed, loading local settings");
          // If auto-sync fails, load local settings
          const localSettings = await loadSettings();
          setSettings(localSettings);
        }
      } catch (error) {
        console.error("Failed to initialize settings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSettings();
  }, []);

  const updateBudget = useCallback(
    async (budget: number) => {
      try {
        await updateMonthlyBudget(budget);
        await refreshSettings();
      } catch (error) {
        console.error("Failed to update budget:", error);
        throw error;
      }
    },
    [refreshSettings],
  );

  const addDeposit = useCallback(
    async (amount: number) => {
      try {
        await addToDepositBalance(amount);
        await refreshSettings();
      } catch (error) {
        console.error("Failed to add deposit:", error);
        throw error;
      }
    },
    [refreshSettings],
  );

  const setDeposit = useCallback(
    async (balance: number) => {
      try {
        await setDepositBalance(balance);
        await refreshSettings();
      } catch (error) {
        console.error("Failed to set deposit:", error);
        throw error;
      }
    },
    [refreshSettings],
  );

  const adjustDepositBalance = useCallback(
    async (amount: number) => {
      try {
        const newBalance = settings.depositBalance + amount;
        await setDepositBalance(newBalance);
        await refreshSettings();
      } catch (error) {
        console.error("Failed to adjust deposit balance:", error);
        throw error;
      }
    },
    [settings.depositBalance, refreshSettings],
  );

  const updateCurrency = useCallback(
    async (currency: Currency) => {
      try {
        await updateCurrencyStorage(currency);
        await refreshSettings();
      } catch (error) {
        console.error("Failed to update currency:", error);
        throw error;
      }
    },
    [refreshSettings],
  );

  const checkAndRolloverMonth = useCallback(
    async (currentMonth: string, lastMonthRemainingBalance: number) => {
      try {
        if (settings.currentMonth !== currentMonth) {
          await rolloverToNewMonth(currentMonth, lastMonthRemainingBalance);
          await refreshSettings();
        }
      } catch (error) {
        console.error("Failed to rollover month:", error);
        throw error;
      }
    },
    [settings.currentMonth, refreshSettings],
  );

  return (
    <SettingsContext.Provider
      value={{
        settings,
        isLoading,
        updateBudget,
        addDeposit,
        setDeposit,
        adjustDepositBalance,
        updateCurrency,
        refreshSettings,
        checkAndRolloverMonth,
        syncFromServer,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};
