import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDebts } from "@/src/context/DebtContext";
import { useExpenses } from "@/src/context/ExpenseContext";
import { useSettings } from "@/src/context/SettingsContext";
import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export const SyncButton: React.FC = () => {
  const { syncStatus, syncNow } = useExpenses();
  const { forceSyncDebts } = useDebts();
  const { syncFromServer } = useSettings();

  const handleSync = async () => {
    // Force sync all data: expenses, debts, and settings (ignores 12-hour interval)
    try {
      await Promise.all([syncNow(), forceSyncDebts(), syncFromServer()]);
    } catch (error) {
      console.error("Manual sync failed:", error);
    }
  };

  const getLastSyncText = () => {
    if (!syncStatus.lastSync) {
      return "Never synced";
    }

    const lastSyncDate = new Date(syncStatus.lastSync);
    const now = new Date();
    const diffInSeconds = Math.floor(
      (now.getTime() - lastSyncDate.getTime()) / 1000,
    );

    if (diffInSeconds < 60) {
      return "Synced just now";
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `Synced ${minutes}m ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `Synced ${hours}h ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `Synced ${days}d ago`;
    }
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={[styles.container, syncStatus.isSyncing && styles.syncing]}
        onPress={handleSync}
        disabled={syncStatus.isSyncing}
      >
        {syncStatus.isSyncing ? (
          <>
            <ActivityIndicator size="small" color="#007AFF" />
            <Text style={styles.text}>Syncing...</Text>
          </>
        ) : (
          <>
            <IconSymbol
              size={22}
              name="arrow.triangle.2.circlepath"
              color="#007AFF"
            />
            <Text style={styles.text}>Sync Now</Text>
          </>
        )}
      </TouchableOpacity>
      <Text style={styles.lastSyncText}>{getLastSyncText()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "flex-end",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "rgba(0, 122, 255, 0.1)",
    borderRadius: 8,
    gap: 6,
  },
  syncing: {
    opacity: 0.7,
  },
  text: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  lastSyncText: {
    fontSize: 11,
    color: "#666",
    marginTop: 4,
    fontWeight: "400",
  },
});
