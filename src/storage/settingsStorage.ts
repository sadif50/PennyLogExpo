import AsyncStorage from "@react-native-async-storage/async-storage";
import { ApiService } from "../services/apiService";
import { Settings } from "../types/settings";
import { getCurrentMonthKey } from "../utils/date";

const SETTINGS_KEY = "@pennylog_settings";

const defaultSettings: Settings = {
  monthlyBudget: 0,
  depositBalance: 0,
  lastUpdated: new Date().toISOString(),
  currentMonth: getCurrentMonthKey(),
  currency: "BDT",
};

export const loadSettings = async (): Promise<Settings> => {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    if (data) {
      const settings = JSON.parse(data);
      // Ensure currentMonth exists for backward compatibility
      if (!settings.currentMonth) {
        settings.currentMonth = getCurrentMonthKey();
      }
      // Ensure currency exists for backward compatibility
      if (!settings.currency) {
        settings.currency = "BDT";
      }
      return settings;
    }
    return defaultSettings;
  } catch (error) {
    console.error("Failed to load settings:", error);
    return defaultSettings;
  }
};

export const saveSettings = async (settings: Settings): Promise<void> => {
  try {
    const updatedSettings = {
      ...settings,
      lastUpdated: new Date().toISOString(),
    };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings));

    // Sync to backend
    ApiService.updateSettings(updatedSettings).catch((error) => {
      console.log("Background settings sync failed:", error.message);
    });
  } catch (error) {
    console.error("Failed to save settings:", error);
    throw error;
  }
};

export const updateMonthlyBudget = async (budget: number): Promise<void> => {
  const settings = await loadSettings();
  settings.monthlyBudget = budget;
  await saveSettings(settings);
};

export const addToDepositBalance = async (amount: number): Promise<void> => {
  const settings = await loadSettings();
  settings.depositBalance += amount;
  await saveSettings(settings);
};

export const setDepositBalance = async (balance: number): Promise<void> => {
  const settings = await loadSettings();
  settings.depositBalance = balance;
  await saveSettings(settings);
};

export const updateCurrency = async (currency: string): Promise<void> => {
  const settings = await loadSettings();
  settings.currency = currency as any;
  await saveSettings(settings);
};

export const rolloverToNewMonth = async (
  newMonth: string,
  remainingBalance: number,
): Promise<void> => {
  const settings = await loadSettings();
  settings.currentMonth = newMonth;
  settings.depositBalance = remainingBalance;
  await saveSettings(settings);
};

export const syncSettingsFromServer = async (): Promise<Settings> => {
  try {
    const serverSettings = await ApiService.fetchSettings();
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(serverSettings));
    return serverSettings;
  } catch (error) {
    console.error("Failed to sync settings from server:", error);
    // Return local settings if sync fails
    return await loadSettings();
  }
};
