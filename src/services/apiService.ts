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

  // Generic fetch wrapper with token refresh on 401/403
  private static async fetchWithRetry(
    url: string,
    options: RequestInit = {},
    retried = false,
  ): Promise<Response> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(url, {
      ...options,
      headers: { ...headers, ...(options.headers || {}) },
    });

    // If we get 401/403 and haven't retried yet, try to refresh token
    if ((response.status === 401 || response.status === 403) && !retried) {
      try {
        console.log("🔄 Token expired, attempting refresh...");
        await AuthService.refreshToken();
        // Retry the request with the new token
        return this.fetchWithRetry(url, options, true);
      } catch {
        console.error("❌ Token refresh failed, signing out...");
        await AuthService.removeToken();
        throw new Error("Session expired. Please sign in again.");
      }
    }

    return response;
  }

  // Fetch all expenses from server
  static async fetchExpenses(): Promise<Expense[]> {
    const response = await this.fetchWithRetry(
      `${API_BASE_URL}${API_ENDPOINTS.EXPENSES}`,
    );
    if (!response.ok) {
      throw new Error("Failed to fetch expenses from server");
    }
    const data = await response.json();
    return data.map((item: any) => ({
      ...item,
      userId: item.userId ?? item.user_id,
      amount: parseFloat(item.amount), // Ensure amount is a number
    }));
  }

  // Create expense on server
  static async createExpense(expense: Expense): Promise<Expense> {
    const response = await this.fetchWithRetry(
      `${API_BASE_URL}${API_ENDPOINTS.EXPENSES}`,
      {
        method: "POST",
        body: JSON.stringify(expense),
      },
    );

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
    const response = await this.fetchWithRetry(
      `${API_BASE_URL}${API_ENDPOINTS.EXPENSES}/${expense.id}`,
      {
        method: "PUT",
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
    const response = await this.fetchWithRetry(
      `${API_BASE_URL}${API_ENDPOINTS.EXPENSES}/${id}`,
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
    const response = await this.fetchWithRetry(
      `${API_BASE_URL}${API_ENDPOINTS.SYNC}`,
      {
        method: "POST",
        body: JSON.stringify({ expenses }),
      },
    );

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
    const fetchWithTimeout = async (url: string, timeout = 5000) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      try {
        const res = await fetch(url, {
          method: "GET",
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        return res;
      } catch (err) {
        clearTimeout(timeoutId);
        throw err;
      }
    };

    try {
      // Try root-level health first (e.g. https://pennylogbd.netlify.app/health)
      const root = API_BASE_URL.replace(/\/api\/?$/, "");
      const rootHealth = `${root.replace(/\/$/, "")}/health`;
      try {
        const r = await fetchWithTimeout(rootHealth);
        if (r.ok) return true;
      } catch {
        // ignore and try the api path next
      }

      // Fallback: try API base + /health (e.g. https://.../api/health)
      const apiHealth = `${API_BASE_URL.replace(/\/$/, "")}/health`;
      try {
        const r2 = await fetchWithTimeout(apiHealth);
        return r2.ok;
      } catch (e2) {
        console.log("Connection check failed for both health endpoints:", e2);
        return false;
      }
    } catch (error) {
      console.log("Connection check unexpected error:", error);
      return false;
    }
  }

  // Fetch user settings from server
  static async fetchSettings(): Promise<Settings> {
    const response = await this.fetchWithRetry(
      `${API_BASE_URL}${API_ENDPOINTS.SETTINGS}`,
    );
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
    const response = await this.fetchWithRetry(
      `${API_BASE_URL}${API_ENDPOINTS.SETTINGS}`,
      {
        method: "PUT",
        body: JSON.stringify({
          monthlyBudget: settings.monthlyBudget,
          depositBalance: settings.depositBalance,
          currentMonth: settings.currentMonth,
        }),
      },
    );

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
