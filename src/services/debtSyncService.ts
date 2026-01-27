/**
 * Debt Sync Service
 * Handles synchronization of debt transactions with the backend server
 */

import NetInfo from "@react-native-community/netinfo";
import { loadDebts, saveDebts } from "../storage/debtStorage";
import { DebtTransaction } from "../types/debt";
import { API_BASE_URL } from "../utils/apiConfig";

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
    const AsyncStorage =
      require("@react-native-async-storage/async-storage").default;
    return await AsyncStorage.getItem("@pennylog_auth_token");
  } catch (error) {
    console.error("Error getting auth token:", error);
    return null;
  }
};

/**
 * Sync debts with server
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
    const response = await fetch(`${API_BASE_URL}/debts/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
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
    const serverResponse = await fetch(`${API_BASE_URL}/debts`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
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

    const response = await fetch(`${API_BASE_URL}/debts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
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

    const response = await fetch(`${API_BASE_URL}/debts/${debtId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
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

    const response = await fetch(`${API_BASE_URL}/debts/${debtId}/settle`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.ok;
  } catch (error) {
    console.error("Error settling debt on server:", error);
    return false;
  }
};
