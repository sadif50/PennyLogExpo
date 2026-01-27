/**
 * Debt Item Component
 * Displays a single debt transaction
 */

import { useColorScheme } from "@/hooks/use-color-scheme";
import dayjs from "dayjs";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { DebtTransaction } from "../types/debt";
import { isDebtOverdue } from "../utils/debtCalculations";

interface DebtItemProps {
  debt: DebtTransaction;
  onSettle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const DebtItem: React.FC<DebtItemProps> = ({
  debt,
  onSettle,
  onDelete,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const isOverdue = isDebtOverdue(debt);
  const isPending = debt.status === "PENDING";

  const handleSettle = () => {
    const action = debt.type === "GIVEN" ? "returned" : "paid";
    Alert.alert("Settle Debt", `Mark this debt as ${action}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Confirm", onPress: () => onSettle(debt.id) },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Debt",
      "Are you sure you want to delete this debt transaction?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDelete(debt.id),
        },
      ],
    );
  };

  return (
    <View
      style={[
        styles.container,
        isDark && styles.containerDark,
        debt.type === "GIVEN" ? styles.givenContainer : styles.takenContainer,
        !isPending && styles.settledContainer,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.personName, isDark && styles.textDark]}>
            {debt.personName}
          </Text>
          <View style={styles.badges}>
            <View
              style={[
                styles.badge,
                debt.type === "GIVEN" ? styles.givenBadge : styles.takenBadge,
              ]}
            >
              <Text style={styles.badgeText}>
                {debt.type === "GIVEN" ? "↑ Given" : "↓ Taken"}
              </Text>
            </View>
            {!isPending && (
              <View style={styles.settledBadge}>
                <Text style={styles.settledBadgeText}>✓ Settled</Text>
              </View>
            )}
            {isPending && isOverdue && (
              <View style={styles.overdueBadge}>
                <Text style={styles.overdueBadgeText}>⚠️ Overdue</Text>
              </View>
            )}
          </View>
        </View>
        <Text style={[styles.amount, isDark && styles.textDark]}>
          ৳{debt.amount.toFixed(2)}
        </Text>
      </View>

      <View style={styles.details}>
        <Text style={[styles.date, isDark && styles.textSecondaryDark]}>
          Date: {dayjs(debt.date).format("MMM D, YYYY")}
        </Text>
        {debt.dueDate && (
          <Text
            style={[
              styles.dueDate,
              isDark && styles.textSecondaryDark,
              isOverdue && styles.overdueDateText,
            ]}
          >
            Due: {dayjs(debt.dueDate).format("MMM D, YYYY")}
          </Text>
        )}
        {debt.settledDate && (
          <Text
            style={[styles.settledDate, isDark && styles.textSecondaryDark]}
          >
            Settled: {dayjs(debt.settledDate).format("MMM D, YYYY")}
          </Text>
        )}
      </View>

      {debt.note && (
        <Text style={[styles.note, isDark && styles.textSecondaryDark]}>
          {debt.note}
        </Text>
      )}

      <View style={styles.actions}>
        {isPending && (
          <TouchableOpacity style={styles.settleButton} onPress={handleSettle}>
            <Text style={styles.settleButtonText}>
              {debt.type === "GIVEN" ? "Mark as Returned" : "Mark as Paid"}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  givenContainer: {
    borderLeftColor: "#FF6B6B",
  },
  takenContainer: {
    borderLeftColor: "#4ECDC4",
  },
  settledContainer: {
    opacity: 0.7,
    backgroundColor: "#f9f9f9",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  headerLeft: {
    flex: 1,
  },
  personName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 6,
  },
  badges: {
    flexDirection: "row",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  givenBadge: {
    backgroundColor: "#FFE5E5",
  },
  takenBadge: {
    backgroundColor: "#E0F7F5",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#333",
  },
  settledBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  settledBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#2E7D32",
  },
  overdueBadge: {
    backgroundColor: "#FFF3CD",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  overdueBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#856404",
  },
  amount: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  details: {
    marginTop: 8,
    marginBottom: 8,
  },
  date: {
    fontSize: 13,
    color: "#666",
    marginBottom: 2,
  },
  dueDate: {
    fontSize: 13,
    color: "#666",
    marginBottom: 2,
  },
  overdueDateText: {
    color: "#D32F2F",
    fontWeight: "600",
  },
  settledDate: {
    fontSize: 13,
    color: "#4CAF50",
    fontWeight: "500",
  },
  note: {
    fontSize: 13,
    color: "#777",
    fontStyle: "italic",
    marginTop: 8,
    marginBottom: 8,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  settleButton: {
    flex: 1,
    backgroundColor: "#4CAF50",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  settleButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#FF6B6B",
    fontWeight: "600",
    fontSize: 14,
  },
  // Dark mode styles
  containerDark: {
    backgroundColor: "#1c1c1e",
  },
  textDark: {
    color: "#fff",
  },
  textSecondaryDark: {
    color: "#aaa",
  },
});
