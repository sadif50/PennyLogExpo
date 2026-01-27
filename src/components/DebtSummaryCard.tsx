/**
 * Debt Summary Card Component
 * Displays summary statistics for debts
 */

import { useColorScheme } from "@/hooks/use-color-scheme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { DebtSummary } from "../types/debt";

interface DebtSummaryCardProps {
  summary: DebtSummary;
}

export const DebtSummaryCard: React.FC<DebtSummaryCardProps> = ({
  summary,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View
          style={[styles.card, styles.givenCard, isDark && styles.cardDark]}
        >
          <Text style={[styles.label, isDark && styles.textSecondaryDark]}>
            Money Given
          </Text>
          <Text style={[styles.amount, isDark && styles.textDark]}>
            ৳{summary.totalPendingGiven.toFixed(2)}
          </Text>
          <Text style={[styles.subtitle, isDark && styles.textSecondaryDark]}>
            Pending
          </Text>
        </View>

        <View
          style={[styles.card, styles.takenCard, isDark && styles.cardDark]}
        >
          <Text style={[styles.label, isDark && styles.textSecondaryDark]}>
            Money Taken
          </Text>
          <Text style={[styles.amount, isDark && styles.textDark]}>
            ৳{summary.totalPendingTaken.toFixed(2)}
          </Text>
          <Text style={[styles.subtitle, isDark && styles.textSecondaryDark]}>
            Pending
          </Text>
        </View>
      </View>

      <View style={[styles.card, styles.netCard, isDark && styles.cardDark]}>
        <Text style={[styles.label, isDark && styles.textSecondaryDark]}>
          Net Balance
        </Text>
        <Text
          style={[
            styles.netAmount,
            summary.netDebt >= 0 ? styles.positive : styles.negative,
          ]}
        >
          ৳{Math.abs(summary.netDebt).toFixed(2)}
        </Text>
        <Text style={[styles.subtitle, isDark && styles.textSecondaryDark]}>
          {summary.netDebt >= 0 ? "Others owe you" : "You owe others"}
        </Text>
      </View>

      {summary.overdueCount > 0 && (
        <View style={[styles.card, styles.overdueCard]}>
          <Text style={styles.overdueText}>
            ⚠️ {summary.overdueCount} overdue debt
            {summary.overdueCount > 1 ? "s" : ""}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  card: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  givenCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#FF6B6B",
  },
  takenCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#4ECDC4",
  },
  netCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#95E1D3",
    marginBottom: 12,
  },
  overdueCard: {
    backgroundColor: "#FFF3CD",
    borderLeftWidth: 4,
    borderLeftColor: "#FFC107",
  },
  label: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
    fontWeight: "500",
  },
  amount: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  netAmount: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 4,
  },
  positive: {
    color: "#4ECDC4",
  },
  negative: {
    color: "#FF6B6B",
  },
  subtitle: {
    fontSize: 11,
    color: "#999",
  },
  overdueText: {
    fontSize: 14,
    color: "#856404",
    fontWeight: "600",
  },
  // Dark mode styles
  cardDark: {
    backgroundColor: "#1c1c1e",
  },
  textDark: {
    color: "#fff",
  },
  textSecondaryDark: {
    color: "#aaa",
  },
});
