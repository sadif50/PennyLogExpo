import { ExpenseItem } from "@/src/components/ExpenseItem";
import { SummaryCard } from "@/src/components/SummaryCard";
import { SyncButton } from "@/src/components/SyncButton";
import { useExpenses } from "@/src/context/ExpenseContext";
import { getCategoryTotals } from "@/src/utils/calculations";
import { CATEGORY_COLORS } from "@/src/utils/constants";
import { getCurrentMonthKey, getMonthName } from "@/src/utils/date";
import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const { getMonthlySummary, expenses } = useExpenses();
  const currentMonth = getCurrentMonthKey();
  const monthlySummary = getMonthlySummary(currentMonth);
  const categoryTotals = getCategoryTotals(
    monthlySummary.byCategory,
    monthlySummary.total,
  );

  const recentExpenses = expenses
    .filter((exp) => exp.date.startsWith(currentMonth))
    .slice(0, 5);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Text style={styles.monthTitle}>{getMonthName(currentMonth)}</Text>
        <Text style={styles.subtitle}>Your expense summary</Text>
      </View>

      <SyncButton />

      <SummaryCard
        title="Total Spent This Month"
        amount={monthlySummary.total}
        subtitle={`${monthlySummary.count} transactions`}
        color="#007AFF"
      />

      {categoryTotals.length > 0 && (
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Top Categories</Text>
          {categoryTotals.slice(0, 3).map((item) => (
            <View key={item.category} style={styles.categoryRow}>
              <View style={styles.categoryLeft}>
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: CATEGORY_COLORS[item.category] },
                  ]}
                />
                <Text style={styles.categoryName}>{item.category}</Text>
              </View>
              <View style={styles.categoryRight}>
                <Text style={styles.categoryAmount}>
                  ${item.amount.toFixed(2)}
                </Text>
                <Text style={styles.categoryPercentage}>
                  {item.percentage.toFixed(0)}%
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {recentExpenses.length > 0 && (
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={styles.sectionTitle}>Recent Expenses</Text>
            <TouchableOpacity onPress={() => router.push("/expenses")}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          {recentExpenses.map((expense) => (
            <ExpenseItem key={expense.id} expense={expense} />
          ))}
        </View>
      )}

      {expenses.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Welcome to PennyLog!</Text>
          <Text style={styles.emptyText}>
            Start tracking your expenses by adding your first transaction
          </Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push("/add-expense")}
          >
            <Text style={styles.addButtonText}>Add Expense</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  monthTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: "#666",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  categorySection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },
  categoryLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  categoryName: {
    fontSize: 15,
    color: "#1a1a1a",
    fontWeight: "500",
  },
  categoryRight: {
    alignItems: "flex-end",
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  categoryPercentage: {
    fontSize: 13,
    color: "#666",
  },
  recentSection: {
    marginTop: 8,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  viewAllText: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 40,
  },
  addButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
