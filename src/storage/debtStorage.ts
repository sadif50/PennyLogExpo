/**
 * Debt Storage Service
 * Handles AsyncStorage operations for debt transactions
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { DebtTransaction } from "../types/debt";

const DEBTS_STORAGE_KEY = "@pennylog_debts";

/**
 * Save debts to AsyncStorage
 */
export const saveDebts = async (debts: DebtTransaction[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(debts);
    await AsyncStorage.setItem(DEBTS_STORAGE_KEY, jsonValue);
  } catch (error) {
    console.error("Error saving debts:", error);
    throw new Error("Failed to save debts");
  }
};

/**
 * Load debts from AsyncStorage
 */
export const loadDebts = async (): Promise<DebtTransaction[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(DEBTS_STORAGE_KEY);
    if (jsonValue === null) {
      return [];
    }
    const debts = JSON.parse(jsonValue);
    // Validate that it's an array
    if (!Array.isArray(debts)) {
      console.warn("Invalid debts data, returning empty array");
      return [];
    }
    return debts;
  } catch (error) {
    console.error("Error loading debts:", error);
    return [];
  }
};

/**
 * Clear all debts from AsyncStorage
 */
export const clearAllDebts = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(DEBTS_STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing debts:", error);
    throw new Error("Failed to clear debts");
  }
};
