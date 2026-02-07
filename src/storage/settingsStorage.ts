import AsyncStorage from "@react-native-async-storage/async-storage";
import { ApiService } from "../services/apiService";
import { AuthService } from "../services/authService";
import { Settings } from "../types/settings";
import { getCurrentMonthKey } from "../utils/date";

const SETTINGS_KEY = "@pennylog_settings";
const SETTINGS_SYNC_STATUS_KEY = "@pennylog_settings_sync_status";

interface SettingsSyncStatus {
  lastSync: string;
}

const defaultSettings: Settings = {
  monthlyBudget: 0,
  depositBalance: 0,
  lastUpdated: new Date().toISOString(),
  currentMonth: getCurrentMonthKey(),
  currency: "BDT",
};

/**
 * Get last sync time for settings
 */
const getLastSyncTime = async (): Promise<string | null> => {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_SYNC_STATUS_KEY);
    if (data) {
      const status: SettingsSyncStatus = JSON.parse(data);
      return status.lastSync;
    }
    return null;
  } catch (error) {
    console.error("Error reading settings sync status:", error);
    return null;
  }
};

/**
 * Update last sync time for settings
 */
const updateLastSyncTime = async (): Promise<void> => {
  try {
    const status: SettingsSyncStatus = {
      lastSync: new Date().toISOString(),
    };
    await AsyncStorage.setItem(
      SETTINGS_SYNC_STATUS_KEY,
      JSON.stringify(status),
    );
  } catch (error) {
    console.error("Error updating settings sync status:", error);
  }
};

/**
 * Check if settings should be auto-synced (12-hour interval)
 */
const shouldAutoSync = async (): Promise<boolean> => {
  try {
    const lastSync = await getLastSyncTime();

    // If never synced, allow sync
    if (!lastSync) {
      return true;
    }

    // Calculate time difference
    const lastSyncTime = new Date(lastSync).getTime();
    const currentTime = new Date().getTime();
    const hoursSinceLastSync = (currentTime - lastSyncTime) / (1000 * 60 * 60);

    // Sync if more than 12 hours have passed
    return hoursSinceLastSync >= 12;
  } catch (error) {
    console.error("Error checking settings auto-sync status:", error);
    // If error reading status, allow sync
    return true;
  }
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
    // Check if user is authenticated
    const isAuthenticated = await AuthService.isAuthenticated();
    if (!isAuthenticated) {
      console.log("⏭️ Cannot sync settings: User not authenticated");
      // Return local settings if not authenticated
      return await loadSettings();
    }

    const serverSettings = await ApiService.fetchSettings();
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(serverSettings));
    // Update last sync time
    await updateLastSyncTime();
    return serverSettings;
  } catch (error) {
    console.error("Failed to sync settings from server:", error);
    // Return local settings if sync fails
    return await loadSettings();
  }
};

/**
 * Auto-sync settings from server with 12-hour interval check
 */
export const autoSyncSettings = async (): Promise<Settings> => {
  try {
    // Check if user is authenticated first
    const isAuthenticated = await AuthService.isAuthenticated();
    if (!isAuthenticated) {
      console.log("⏭️ Skipping settings auto-sync: User not authenticated");
      // Return local settings if not authenticated
      return await loadSettings();
    }

    const should = await shouldAutoSync();
    if (!should) {
      // If not time to sync yet, return local settings
      return await loadSettings();
    }

    // Perform sync
    const serverSettings = await ApiService.fetchSettings();
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(serverSettings));
    // Update last sync time
    await updateLastSyncTime();
    return serverSettings;
  } catch (error) {
    console.error("Failed to auto-sync settings from server:", error);
    // Return local settings if sync fails
    return await loadSettings();
  }
};
