import AsyncStorage from "@react-native-async-storage/async-storage";
import { Expense } from "../types/expense";
import { STORAGE_KEY } from "../utils/constants";

export const saveExpenses = async (expenses: Expense[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(expenses);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (error) {
    console.error("Error saving expenses:", error);
    throw new Error("Failed to save expenses");
  }
};

export const loadExpenses = async (): Promise<Expense[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue === null) {
      return [];
    }
    const parsed = JSON.parse(jsonValue);
    if (!Array.isArray(parsed)) {
      console.warn("Corrupted storage data, resetting to empty array");
      return [];
    }
    return parsed;
  } catch (error) {
    console.error("Error loading expenses:", error);
    return [];
  }
};

export const clearAllExpenses = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing expenses:", error);
    throw new Error("Failed to clear expenses");
  }
};
