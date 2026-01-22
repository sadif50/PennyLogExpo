import { useExpenses } from "@/src/context/ExpenseContext";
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
        <Text style={styles.icon}>🔄</Text>
      )}
      <View style={styles.textContainer}>
        <Text style={styles.text}>
          {syncStatus.isSyncing ? "Syncing..." : "Sync Now"}
        </Text>
        {syncStatus.lastSync && !syncStatus.isSyncing && (
          <Text style={styles.lastSync}>
            Last: {new Date(syncStatus.lastSync).toLocaleTimeString()}
          </Text>
        )}
        {syncStatus.error && !syncStatus.isSyncing && (
          <Text style={styles.error}>{syncStatus.error}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  syncing: {
    opacity: 0.7,
  },
  icon: {
    fontSize: 20,
    marginRight: 8,
  },
  textContainer: {
    flex: 1,
  },
  text: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  lastSync: {
    color: "#fff",
    fontSize: 11,
    opacity: 0.8,
    marginTop: 2,
  },
  error: {
    color: "#FFD60A",
    fontSize: 11,
    marginTop: 2,
  },
});
