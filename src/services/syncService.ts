import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { loadExpenses, saveExpenses } from "../storage/expenseStorage";
import { Expense } from "../types/expense";
import { ApiService } from "./apiService";
import { AuthService } from "./authService";

const SYNC_STATUS_KEY = "@pennylog_sync_status";

export interface SyncStatus {
  isSyncing: boolean;
  lastSync: string | null;
  error: string | null;
}

export class SyncService {
  private static syncPromise: Promise<Expense[]> | null = null;
  private static statusUpdateQueue: Promise<void> = Promise.resolve();

  // Get current sync status
  static async getSyncStatus(): Promise<SyncStatus> {
    try {
      const statusJson = await AsyncStorage.getItem(SYNC_STATUS_KEY);
      if (statusJson) {
        return JSON.parse(statusJson);
      }
    } catch (error) {
      console.error("Error reading sync status:", error);
    }

    return {
      isSyncing: false,
      lastSync: null,
      error: null,
    };
  }

  // Update sync status
  static async updateSyncStatus(status: Partial<SyncStatus>): Promise<void> {
    this.statusUpdateQueue = this.statusUpdateQueue.then(async () => {
      try {
        const currentStatus = await this.getSyncStatus();
        const mergedStatus = { ...currentStatus, ...status };

        // Prevent timestamp regressions from out-of-order async writes.
        const currentTime = currentStatus.lastSync
          ? new Date(currentStatus.lastSync).getTime()
          : -1;
        const nextTime = mergedStatus.lastSync
          ? new Date(mergedStatus.lastSync).getTime()
          : -1;

        if (
          Number.isFinite(currentTime) &&
          Number.isFinite(nextTime) &&
          nextTime < currentTime
        ) {
          mergedStatus.lastSync = currentStatus.lastSync;
        }

        await AsyncStorage.setItem(
          SYNC_STATUS_KEY,
          JSON.stringify(mergedStatus),
        );
      } catch (error) {
        console.error("Error updating sync status:", error);
      }
    });

    await this.statusUpdateQueue;
  }

  // Check if device has internet connection
  static async hasInternetConnection(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected === true && state.isInternetReachable === true;
  }

  // Sync local data to server
  static async syncToServer(): Promise<void> {
    console.log("🔄 Starting sync to server...");

    // Check internet connection
    const hasInternet = await this.hasInternetConnection();
    if (!hasInternet) {
      console.log("⚠️ No internet connection, skipping sync");
      throw new Error("No internet connection");
    }

    // Check if server is reachable
    const serverReachable = await ApiService.checkConnection();
    if (!serverReachable) {
      console.log("⚠️ Server not reachable, skipping sync");
      throw new Error("Server not reachable");
    }

    await this.updateSyncStatus({ isSyncing: true, error: null });

    try {
      // Load local expenses
      const localExpenses = await loadExpenses();

      console.log(
        `📤 Syncing ${JSON.stringify(localExpenses)} local expenses to server...`,
      );

      if (localExpenses.length === 0) {
        console.log("ℹ️ No local expenses to sync");
        await this.updateSyncStatus({
          isSyncing: false,
          lastSync: new Date().toISOString(),
        });
        return;
      }

      // Sync to server
      await ApiService.syncExpenses(localExpenses);

      console.log(
        `✅ Successfully synced ${localExpenses.length} expenses to server`,
      );

      await this.updateSyncStatus({
        isSyncing: false,
        lastSync: new Date().toISOString(),
        error: null,
      });
    } catch (error) {
      console.error("❌ Sync to server failed:", error);
      await this.updateSyncStatus({
        isSyncing: false,
        error: error instanceof Error ? error.message : "Sync failed",
      });
      throw error;
    }
  }

  // Sync from server to local
  static async syncFromServer(): Promise<Expense[]> {
    console.log("📥 Starting sync from server...");

    // Check internet connection
    const hasInternet = await this.hasInternetConnection();
    if (!hasInternet) {
      console.log("⚠️ No internet connection, loading from local storage");
      return loadExpenses();
    }

    // Check if server is reachable
    const serverReachable = await ApiService.checkConnection();
    if (!serverReachable) {
      console.log("⚠️ Server not reachable, loading from local storage");
      return loadExpenses();
    }

    await this.updateSyncStatus({ isSyncing: true, error: null });

    try {
      // Fetch from server
      const serverExpenses = await ApiService.fetchExpenses();

      // Load local expenses
      const localExpenses = await loadExpenses();

      // Merge: prefer server data but keep any local-only items
      const mergedExpenses = this.mergeExpenses(localExpenses, serverExpenses);

      // Save merged data locally
      await saveExpenses(mergedExpenses);

      console.log(
        `✅ Successfully synced ${serverExpenses.length} expenses from server`,
      );

      await this.updateSyncStatus({
        isSyncing: false,
        lastSync: new Date().toISOString(),
        error: null,
      });

      return mergedExpenses;
    } catch (error) {
      console.error("❌ Sync from server failed:", error);
      await this.updateSyncStatus({
        isSyncing: false,
        error: error instanceof Error ? error.message : "Sync failed",
      });

      // Fallback to local data
      return loadExpenses();
    }
  }

  // Full bidirectional sync
  static async fullSync(): Promise<Expense[]> {
    if (this.syncPromise) {
      console.log("⏭️ Sync already in progress, reusing existing sync task");
      return this.syncPromise;
    }

    console.log("🔄 Starting full bidirectional sync...");

    this.syncPromise = (async () => {
      try {
        // First sync local changes to server
        await this.syncToServer();

        // Then sync server data back to local
        const expenses = await this.syncFromServer();

        console.log("✅ Full sync completed successfully");
        return expenses;
      } catch (error) {
        console.error("❌ Full sync failed:", error);
        // Return local data on failure
        return loadExpenses();
      } finally {
        this.syncPromise = null;
      }
    })();

    return this.syncPromise;
  }

  // Merge local and server expenses (simple merge - server wins on conflicts)
  private static mergeExpenses(
    localExpenses: Expense[],
    serverExpenses: Expense[],
  ): Expense[] {
    const serverIds = new Set(serverExpenses.map((e) => e.id));
    const localOnly = localExpenses.filter((e) => !serverIds.has(e.id));

    return [...serverExpenses, ...localOnly];
  }

  // Auto-sync on app open (non-blocking)
  static async autoSync(): Promise<void> {
    // Check if user is authenticated first
    const isAuthenticated = await AuthService.isAuthenticated();
    if (!isAuthenticated) {
      console.log("⏭️ Skipping auto-sync: User not authenticated");
      return;
    }

    const currentStatus = await this.getSyncStatus();
    if (currentStatus.isSyncing || this.syncPromise) {
      console.log("⏭️ Skipping auto-sync: Sync already in progress");
      return;
    }

    // Check if auto-sync is needed (12 hours interval)
    const shouldSync = await this.shouldAutoSync();

    if (!shouldSync) {
      console.log("⏭️ Skipping auto-sync (less than 12 hours since last sync)");
      return;
    }

    console.log("🔄 Starting auto-sync...");
    this.fullSync().catch((error) => {
      console.log("Auto-sync failed (continuing offline):", error.message);
    });
  }

  // Check if auto-sync should run (12 hours interval)
  static async shouldAutoSync(): Promise<boolean> {
    try {
      const status = await this.getSyncStatus();

      // If never synced, should sync
      if (!status.lastSync) {
        return true;
      }

      // Calculate time difference
      const lastSyncTime = new Date(status.lastSync).getTime();
      if (!Number.isFinite(lastSyncTime)) {
        return true;
      }
      const currentTime = new Date().getTime();
      const hoursSinceLastSync =
        (currentTime - lastSyncTime) / (1000 * 60 * 60);

      // Sync if more than 12 hours have passed
      return hoursSinceLastSync >= 12;
    } catch (error) {
      console.error("Error checking auto-sync status:", error);
      // If error reading status, allow sync
      return true;
    }
  }
}
