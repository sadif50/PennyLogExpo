import { Expense } from "../types/expense";
import { API_BASE_URL, API_ENDPOINTS, USER_ID } from "../utils/apiConfig";

export class ApiService {
  // Fetch all expenses from server
  static async fetchExpenses(): Promise<Expense[]> {
    const response = await fetch(
      `${API_BASE_URL}${API_ENDPOINTS.EXPENSES}?userId=${USER_ID}`,
    );
    if (!response.ok) {
      throw new Error("Failed to fetch expenses from server");
    }
    const data = await response.json();
    return data.map((item: any) => ({
      ...item,
      amount: parseFloat(item.amount), // Ensure amount is a number
    }));
  }

  // Create expense on server
  static async createExpense(expense: Expense): Promise<Expense> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.EXPENSES}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...expense, userId: USER_ID }),
    });

    if (!response.ok) {
      throw new Error("Failed to create expense on server");
    }
    const data = await response.json();
    return {
      ...data,
      amount: parseFloat(data.amount),
    };
  }

  // Update expense on server
  static async updateExpense(expense: Expense): Promise<Expense> {
    const response = await fetch(
      `${API_BASE_URL}${API_ENDPOINTS.EXPENSES}/${expense.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...expense, userId: USER_ID }),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to update expense on server");
    }
    const data = await response.json();
    return {
      ...data,
      amount: parseFloat(data.amount),
    };
  }

  // Delete expense on server
  static async deleteExpense(id: string): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}${API_ENDPOINTS.EXPENSES}/${id}?userId=${USER_ID}`,
      {
        method: "DELETE",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to delete expense on server");
    }
  }

  // Bulk sync expenses
  static async syncExpenses(expenses: Expense[]): Promise<void> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.SYNC}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ expenses, userId: USER_ID }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Sync failed with status ${response.status}: ${errorText}`);
      throw new Error(
        `Failed to sync expenses: ${response.status} ${errorText}`,
      );
    }
  }

  // Check if server is reachable
  static async checkConnection(): Promise<boolean> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    try {
      const response = await fetch(
        `${API_BASE_URL.replace("/api", "")}/health`,
        {
          method: "GET",
          signal: controller.signal,
        },
      );
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      console.log("Connection check failed:", error);
      return false;
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
