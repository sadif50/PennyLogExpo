import { Expense } from "../types/expense";
import { Settings } from "../types/settings";
import { API_BASE_URL, API_ENDPOINTS } from "../utils/apiConfig";
import { AuthService } from "./authService";

export class ApiService {
  // Get authorization header
  private static async getAuthHeaders(): Promise<HeadersInit> {
    const token = await AuthService.getToken();
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  // Fetch all expenses from server
  static async fetchExpenses(): Promise<Expense[]> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.EXPENSES}`, {
      headers: await this.getAuthHeaders(),
    });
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
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(expense),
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
        headers: await this.getAuthHeaders(),
        body: JSON.stringify(expense),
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
      `${API_BASE_URL}${API_ENDPOINTS.EXPENSES}/${id}`,
      {
        method: "DELETE",
        headers: await this.getAuthHeaders(),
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
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ expenses }),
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

  // Fetch user settings from server
  static async fetchSettings(): Promise<Settings> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.SETTINGS}`, {
      headers: await this.getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error("Failed to fetch settings from server");
    }
    const data = await response.json();
    return {
      monthlyBudget: parseFloat(data.monthlyBudget || "0"),
      depositBalance: parseFloat(data.depositBalance || "0"),
      currentMonth: data.currentMonth,
      lastUpdated: data.lastUpdated,
      currency: data.currency || "BDT",
    };
  }

  // Update user settings on server
  static async updateSettings(settings: Settings): Promise<Settings> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.SETTINGS}`, {
      method: "PUT",
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({
        monthlyBudget: settings.monthlyBudget,
        depositBalance: settings.depositBalance,
        currentMonth: settings.currentMonth,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to update settings on server");
    }
    const data = await response.json();
    return {
      monthlyBudget: parseFloat(data.monthlyBudget || "0"),
      depositBalance: parseFloat(data.depositBalance || "0"),
      currentMonth: data.currentMonth,
      lastUpdated: data.lastUpdated,
      currency: data.currency || "BDT",
    };
  }

  // Check for app updates
  static async checkForUpdates(): Promise<{
    version: string;
    downloadLink: string;
    releaseNotes: string;
    createdAt: string;
  }> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.APP_UPDATE}`);
    if (!response.ok) {
      throw new Error("Failed to check for updates");
    }
    return await response.json();
  }
}
