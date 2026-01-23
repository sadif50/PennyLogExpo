import { useExpenses } from "@/src/context/ExpenseContext";
import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

export const SyncButton: React.FC = () => {
  const { syncStatus, syncNow } = useExpenses();

  const handleSync = async () => {
    await syncNow();
  };

  return (
    <TouchableOpacity
      style={[styles.container, syncStatus.isSyncing && styles.syncing]}
      onPress={handleSync}
      disabled={syncStatus.isSyncing}
    >
      {syncStatus.isSyncing ? (
        <ActivityIndicator size="small" color="#fff" />
      ) : (
        <Text style={styles.text}>
          {syncStatus.isSyncing ? "Syncing..." : "Sync"}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  syncing: {
    opacity: 0.7,
  },
  text: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});
