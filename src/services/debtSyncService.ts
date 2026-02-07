/**
 * Debt Sync Service
 * Handles synchronization of debt transactions with the backend server
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { loadDebts, saveDebts } from "../storage/debtStorage";
import { DebtTransaction } from "../types/debt";
import { API_BASE_URL } from "../utils/apiConfig";
import { AuthService } from "./authService";

const DEBT_SYNC_STATUS_KEY = "@pennylog_debt_sync_status";

interface DebtSyncStatus {
  lastSync: string | null;
}

/**
 * Get last debt sync time
 */
const getLastSyncTime = async (): Promise<string | null> => {
  try {
    const statusJson = await AsyncStorage.getItem(DEBT_SYNC_STATUS_KEY);
    if (statusJson) {
      const status: DebtSyncStatus = JSON.parse(statusJson);
      return status.lastSync;
    }
  } catch (error) {
    console.error("Error reading debt sync status:", error);
  }
  return null;
};

/**
 * Update last debt sync time
 */
const updateLastSyncTime = async (): Promise<void> => {
  try {
    const status: DebtSyncStatus = {
      lastSync: new Date().toISOString(),
    };
    await AsyncStorage.setItem(DEBT_SYNC_STATUS_KEY, JSON.stringify(status));
  } catch (error) {
    console.error("Error updating debt sync status:", error);
  }
};

/**
 * Check if auto-sync should run (12 hours interval)
 */
const shouldAutoSync = async (): Promise<boolean> => {
  try {
    const lastSync = await getLastSyncTime();

    // If never synced, should sync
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
    console.error("Error checking debt auto-sync status:", error);
    // If error reading status, allow sync
    return true;
  }
};

/**
 * Check if device is online
 */
const isOnline = async (): Promise<boolean> => {
  const state = await NetInfo.fetch();
  return state.isConnected ?? false;
};

/**
 * Get authentication token from storage
 */
const getAuthToken = async (): Promise<string | null> => {
  try {
    return await AuthService.getToken();
  } catch (error) {
    console.error("Error getting auth token:", error);
    return null;
  }
};

/**
 * Generic fetch wrapper with token refresh on 401/403
 */
const fetchWithRetry = async (
  url: string,
  options: RequestInit = {},
  retried = false,
): Promise<Response> => {
  const token = await getAuthToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // If we get 401/403 and haven't retried yet, try to refresh token
  if ((response.status === 401 || response.status === 403) && !retried) {
    try {
      console.log("🔄 Token expired, attempting refresh...");
      await AuthService.refreshToken();
      // Retry the request with the new token
      return fetchWithRetry(url, options, true);
    } catch (error) {
      console.error("❌ Token refresh failed, signing out...");
      await AuthService.removeToken();
      throw new Error("Session expired. Please sign in again.");
    }
  }

  return response;
};

/**
 * Auto-sync debts with 12-hour interval check
 */
export const autoSyncDebts = async (): Promise<{
  success: boolean;
  syncedCount: number;
  error?: string;
}> => {
  try {
    const should = await shouldAutoSync();
    if (!should) {
      return {
        success: true,
        syncedCount: 0,
      };
    }

    const result = await syncDebts();
    if (result.success) {
      await updateLastSyncTime();
    }
    return result;
  } catch (error) {
    console.error("Auto-sync error:", error);
    return {
      success: false,
      syncedCount: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Sync debts with server (force sync)
 * Pushes local debts to server and pulls server debts
 */
export const syncDebts = async (): Promise<{
  success: boolean;
  syncedCount: number;
  error?: string;
}> => {
  try {
    // Check internet connection
    const online = await isOnline();
    if (!online) {
      return {
        success: false,
        syncedCount: 0,
        error: "No internet connection",
      };
    }

    // Get auth token
    const token = await getAuthToken();
    if (!token) {
      return {
        success: false,
        syncedCount: 0,
        error: "Not authenticated",
      };
    }

    // Load local debts
    const localDebts = await loadDebts();

    // Push local debts to server (bulk sync)
    const response = await fetchWithRetry(`${API_BASE_URL}/debts/sync`, {
      method: "POST",
      body: JSON.stringify({
        debts: localDebts.map((debt) => ({
          id: debt.id,
          type: debt.type,
          amount: debt.amount,
          personName: debt.personName,
          date: debt.date,
          dueDate: debt.dueDate,
          status: debt.status,
          note: debt.note,
          settledDate: debt.settledDate,
          createdAt: debt.createdAt,
          updatedAt: debt.updatedAt,
        })),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to sync debts");
    }

    // Pull debts from server
    const serverResponse = await fetchWithRetry(`${API_BASE_URL}/debts`, {
      method: "GET",
    });

    if (!serverResponse.ok) {
      throw new Error("Failed to fetch debts from server");
    }

    const serverDebts = await serverResponse.json();

    // Convert server debts to local format
    const formattedDebts: DebtTransaction[] = serverDebts.map((debt: any) => ({
      id: debt.id,
      type: debt.type,
      amount: parseFloat(debt.amount),
      personName: debt.person_name,
      date: debt.date,
      dueDate: debt.due_date,
      status: debt.status,
      note: debt.note,
      settledDate: debt.settled_date,
      createdAt: debt.created_at,
      updatedAt: debt.updated_at,
    }));

    // Merge with local debts (server takes precedence)
    const mergedDebts = mergeDebts(localDebts, formattedDebts);

    // Save merged debts locally
    await saveDebts(mergedDebts);

    // Update last sync time
    await updateLastSyncTime();

    return {
      success: true,
      syncedCount: mergedDebts.length,
    };
  } catch (error) {
    console.error("Sync error:", error);
    return {
      success: false,
      syncedCount: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Merge local and server debts
 * Server data takes precedence, but preserve local-only items
 */
const mergeDebts = (
  localDebts: DebtTransaction[],
  serverDebts: DebtTransaction[],
): DebtTransaction[] => {
  const mergedMap = new Map<string, DebtTransaction>();

  // Add all local debts first
  localDebts.forEach((debt) => {
    mergedMap.set(debt.id, debt);
  });

  // Override with server debts (server wins conflicts)
  serverDebts.forEach((debt) => {
    mergedMap.set(debt.id, debt);
  });

  // Convert map back to array and sort by date
  return Array.from(mergedMap.values()).sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
};

/**
 * Sync a single debt transaction with server
 */
export const syncSingleDebt = async (
  debt: DebtTransaction,
): Promise<boolean> => {
  try {
    const online = await isOnline();
    if (!online) {
      console.log("Offline - will sync later");
      return false;
    }

    const token = await getAuthToken();
    if (!token) {
      console.log("Not authenticated - will sync later");
      return false;
    }

    const response = await fetchWithRetry(`${API_BASE_URL}/debts`, {
      method: "POST",
      body: JSON.stringify({
        id: debt.id,
        type: debt.type,
        amount: debt.amount,
        personName: debt.personName,
        date: debt.date,
        dueDate: debt.dueDate,
        status: debt.status,
        note: debt.note,
        settledDate: debt.settledDate,
        createdAt: debt.createdAt,
        updatedAt: debt.updatedAt,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error("Error syncing single debt:", error);
    return false;
  }
};

/**
 * Delete debt from server
 */
export const deleteDebtFromServer = async (
  debtId: string,
): Promise<boolean> => {
  try {
    const online = await isOnline();
    if (!online) {
      return false;
    }

    const token = await getAuthToken();
    if (!token) {
      return false;
    }

    const response = await fetchWithRetry(`${API_BASE_URL}/debts/${debtId}`, {
      method: "DELETE",
    });

    return response.ok;
  } catch (error) {
    console.error("Error deleting debt from server:", error);
    return false;
  }
};

/**
 * Settle debt on server
 */
export const settleDebtOnServer = async (debtId: string): Promise<boolean> => {
  try {
    const online = await isOnline();
    if (!online) {
      return false;
    }

    const token = await getAuthToken();
    if (!token) {
      return false;
    }

    const response = await fetchWithRetry(
      `${API_BASE_URL}/debts/${debtId}/settle`,
      {
        method: "PUT",
      },
    );

    return response.ok;
  } catch (error) {
    console.error("Error settling debt on server:", error);
    return false;
  }
};
