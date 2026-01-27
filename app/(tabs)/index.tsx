import { useColorScheme } from "@/hooks/use-color-scheme";
import { ExpenseItem } from "@/src/components/ExpenseItem";
import { SummaryCard } from "@/src/components/SummaryCard";
import { SyncButton } from "@/src/components/SyncButton";
import { useDebts } from "@/src/context/DebtContext";
import { useExpenses } from "@/src/context/ExpenseContext";
import { useSettings } from "@/src/context/SettingsContext";
import { CURRENCY_SYMBOLS } from "@/src/types/settings";
import {
  calculateMonthlySummary,
  calculateTotalForPeriod,
  formatCurrency,
  getCategoryTotals,
} from "@/src/utils/calculations";
import { CATEGORY_COLORS } from "@/src/utils/constants";
import {
  getCurrentMonthKey,
  getMonthName,
  isThisWeek,
  isToday,
  isYesterday,
} from "@/src/utils/date";
import { router } from "expo-router";
import React, { useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { getMonthlySummary, expenses } = useExpenses();
  const { settings, checkAndRolloverMonth } = useSettings();
  const { getSummary: getDebtSummary } = useDebts();
  const currentMonth = getCurrentMonthKey();
  const monthlySummary = getMonthlySummary(currentMonth);
  const debtSummary = getDebtSummary();
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency] || "৳";
  const categoryTotals = getCategoryTotals(
    monthlySummary.byCategory,
    monthlySummary.total,
  );

  // Check if we need to rollover to a new month
  useEffect(() => {
    const checkMonthRollover = async () => {
      if (settings.currentMonth && settings.currentMonth !== currentMonth) {
        // Calculate last month's remaining balance
        const lastMonthSummary = calculateMonthlySummary(
          expenses,
          settings.currentMonth,
        );
        const lastMonthRemainingBalance =
          settings.depositBalance - lastMonthSummary.total;

        // Rollover to new month with remaining balance
        await checkAndRolloverMonth(currentMonth, lastMonthRemainingBalance);
      }
    };

    checkMonthRollover();
  }, [
    currentMonth,
    settings.currentMonth,
    settings.depositBalance,
    expenses,
    checkAndRolloverMonth,
  ]);

  // Calculate period totals
  const todayTotal = calculateTotalForPeriod(expenses, isToday);
  const yesterdayTotal = calculateTotalForPeriod(expenses, isYesterday);
  const thisWeekTotal = calculateTotalForPeriod(expenses, isThisWeek);

  // Calculate remaining budget and balance
  const remainingBudget = settings.monthlyBudget - monthlySummary.total;
  const remainingBalance = settings.depositBalance - monthlySummary.total;

  const recentExpenses = expenses
    .filter((exp) => exp.date.startsWith(currentMonth))
    .slice(0, 5);

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.headerRow}>
        <View style={styles.header}>
          <Text style={[styles.monthTitle, isDark && styles.textDark]}>
            {getMonthName(currentMonth)}
          </Text>
          <Text style={[styles.subtitle, isDark && styles.textSecondaryDark]}>
            Your expense summary
          </Text>
        </View>
        <SyncButton />
      </View>

      <SummaryCard
        title="Total Spent This Month"
        amount={monthlySummary.total}
        subtitle={`${monthlySummary.count} transactions`}
        color="#007AFF"
        currencySymbol={currencySymbol}
      />

      <View style={styles.periodSummaryContainer}>
        <View style={[styles.periodCard, isDark && styles.cardDark]}>
          <Text
            style={[styles.periodLabel, isDark && styles.textSecondaryDark]}
          >
            Today
          </Text>
          <Text style={[styles.periodAmount, isDark && styles.textDark]}>
            {formatCurrency(todayTotal, currencySymbol)}
          </Text>
        </View>
        <View style={[styles.periodCard, isDark && styles.cardDark]}>
          <Text
            style={[styles.periodLabel, isDark && styles.textSecondaryDark]}
          >
            Yesterday
          </Text>
          <Text style={[styles.periodAmount, isDark && styles.textDark]}>
            {formatCurrency(yesterdayTotal, currencySymbol)}
          </Text>
        </View>
        <View style={[styles.periodCard, isDark && styles.cardDark]}>
          <Text
            style={[styles.periodLabel, isDark && styles.textSecondaryDark]}
          >
            This Week
          </Text>
          <Text style={[styles.periodAmount, isDark && styles.textDark]}>
            {formatCurrency(thisWeekTotal, currencySymbol)}
          </Text>
        </View>
      </View>

      {settings.monthlyBudget > 0 && (
        <View style={styles.budgetSection}>
          <View style={[styles.budgetCard, isDark && styles.cardDark]}>
            <View style={styles.budgetHeader}>
              <Text style={[styles.budgetTitle, isDark && styles.textDark]}>
                Monthly Budget
              </Text>
              <TouchableOpacity onPress={() => router.push("/settings")}>
                <Text style={styles.editLink}>Edit</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.budgetRow}>
              <View style={styles.budgetItem}>
                <Text style={styles.budgetLabel}>Budget</Text>
                <Text style={styles.budgetValue}>
                  {formatCurrency(settings.monthlyBudget, currencySymbol)}
                </Text>
              </View>
              <View style={styles.budgetItem}>
                <Text style={styles.budgetLabel}>Spent</Text>
                <Text style={styles.budgetValue}>
                  {formatCurrency(monthlySummary.total, currencySymbol)}
                </Text>
              </View>
              <View style={styles.budgetItem}>
                <Text style={styles.budgetLabel}>Remaining</Text>
                <Text
                  style={[
                    styles.budgetValue,
                    remainingBudget < 0
                      ? styles.budgetNegative
                      : styles.budgetPositive,
                  ]}
                >
                  {formatCurrency(remainingBudget, currencySymbol)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {settings.depositBalance > 0 && (
        <View style={styles.depositSection}>
          <View style={[styles.depositCard, isDark && styles.cardDark]}>
            <View style={styles.depositHeader}>
              <Text style={[styles.depositTitle, isDark && styles.textDark]}>
                Deposit Balance (Cash in Hand)
              </Text>
              <TouchableOpacity onPress={() => router.push("/settings")}>
                <Text style={styles.editLink}>Edit</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.depositRow}>
              <View style={styles.depositItem}>
                <Text style={styles.depositLabel}>Initial</Text>
                <Text style={styles.depositValue}>
                  {formatCurrency(settings.depositBalance, currencySymbol)}
                </Text>
              </View>
              <View style={styles.depositItem}>
                <Text style={styles.depositLabel}>Spent</Text>
                <Text style={styles.depositValue}>
                  {formatCurrency(monthlySummary.total, currencySymbol)}
                </Text>
              </View>
              <View style={styles.depositItem}>
                <Text style={styles.depositLabel}>Balance</Text>
                <Text
                  style={[
                    styles.depositValue,
                    remainingBalance < 0
                      ? styles.depositNegative
                      : styles.depositPositive,
                  ]}
                >
                  {formatCurrency(remainingBalance, currencySymbol)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Debt Summary Section */}
      {(debtSummary.totalPendingGiven > 0 ||
        debtSummary.totalPendingTaken > 0) && (
        <View style={styles.debtSection}>
          <View style={[styles.debtCard, isDark && styles.cardDark]}>
            <View style={styles.debtHeader}>
              <Text style={[styles.debtTitle, isDark && styles.textDark]}>
                Debt Summary
              </Text>
              <TouchableOpacity onPress={() => router.push("/debts")}>
                <Text style={styles.editLink}>View All</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.debtRow}>
              <View style={styles.debtItem}>
                <Text
                  style={[styles.debtLabel, isDark && styles.textSecondaryDark]}
                >
                  Money Given
                </Text>
                <Text style={[styles.debtValue, styles.debtGiven]}>
                  {formatCurrency(
                    debtSummary.totalPendingGiven,
                    currencySymbol,
                  )}
                </Text>
              </View>
              <View style={styles.debtItem}>
                <Text
                  style={[styles.debtLabel, isDark && styles.textSecondaryDark]}
                >
                  Money Taken
                </Text>
                <Text style={[styles.debtValue, styles.debtTaken]}>
                  {formatCurrency(
                    debtSummary.totalPendingTaken,
                    currencySymbol,
                  )}
                </Text>
              </View>
              <View style={styles.debtItem}>
                <Text
                  style={[styles.debtLabel, isDark && styles.textSecondaryDark]}
                >
                  Net Balance
                </Text>
                <Text
                  style={[
                    styles.debtValue,
                    debtSummary.netDebt >= 0
                      ? styles.debtPositive
                      : styles.debtNegative,
                  ]}
                >
                  {formatCurrency(
                    Math.abs(debtSummary.netDebt),
                    currencySymbol,
                  )}
                </Text>
                <Text
                  style={[
                    styles.debtNetLabel,
                    isDark && styles.textSecondaryDark,
                  ]}
                >
                  {debtSummary.netDebt >= 0
                    ? "Others owe you"
                    : "You owe others"}
                </Text>
              </View>
            </View>
            {debtSummary.overdueCount > 0 && (
              <View
                style={[styles.debtWarning, isDark && styles.debtWarningDark]}
              >
                <Text
                  style={[styles.debtWarningText, isDark && styles.textDark]}
                >
                  ⚠️ {debtSummary.overdueCount} overdue debt
                  {debtSummary.overdueCount > 1 ? "s" : ""}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {categoryTotals.length > 0 && (
        <View style={[styles.categorySection, isDark && styles.cardDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Top Categories
          </Text>
          {categoryTotals.slice(0, 3).map((item) => (
            <View
              key={item.category}
              style={[styles.categoryRow, isDark && styles.categoryRowDark]}
            >
              <View style={styles.categoryLeft}>
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: CATEGORY_COLORS[item.category] },
                  ]}
                />
                <Text style={[styles.categoryName, isDark && styles.textDark]}>
                  {item.category}
                </Text>
              </View>
              <View style={styles.categoryRight}>
                <Text
                  style={[styles.categoryAmount, isDark && styles.textDark]}
                >
                  {formatCurrency(item.amount, currencySymbol)}
                </Text>
                <Text
                  style={[
                    styles.categoryPercentage,
                    isDark && styles.textSecondaryDark,
                  ]}
                >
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
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
              Recent Expenses
            </Text>
            <TouchableOpacity onPress={() => router.push("/expenses")}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          {recentExpenses.map((expense) => (
            <ExpenseItem
              key={expense.id}
              expense={expense}
              currencySymbol={currencySymbol}
            />
          ))}
        </View>
      )}

      {expenses.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyTitle, isDark && styles.textDark]}>
            Welcome to PennyLog!
          </Text>
          <Text style={[styles.emptyText, isDark && styles.textSecondaryDark]}>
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  header: {
    flex: 1,
    marginRight: 12,
  },
  monthTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#007AFF",
    marginBottom: 2,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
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
  periodSummaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 8,
  },
  periodCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  periodLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 6,
    fontWeight: "500",
  },
  periodAmount: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  budgetSection: {
    marginBottom: 16,
  },
  budgetCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  budgetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  budgetTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  editLink: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
  },
  budgetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  budgetItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
  },
  budgetLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  budgetValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  budgetPositive: {
    color: "#34C759",
  },
  budgetNegative: {
    color: "#FF3B30",
  },
  depositSection: {
    marginBottom: 16,
  },
  depositCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  depositHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  depositTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  depositRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  depositItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
  },
  depositLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  depositValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  depositPositive: {
    color: "#34C759",
  },
  depositNegative: {
    color: "#FF3B30",
  },
  debtSection: {
    marginBottom: 16,
  },
  debtCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "#4ECDC4",
  },
  debtHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  debtTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  debtRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  debtItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
  },
  debtLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  debtValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  debtGiven: {
    color: "#FF6B6B",
  },
  debtTaken: {
    color: "#4ECDC4",
  },
  debtPositive: {
    color: "#4ECDC4",
  },
  debtNegative: {
    color: "#FF6B6B",
  },
  debtNetLabel: {
    fontSize: 10,
    color: "#999",
    marginTop: 2,
  },
  debtWarning: {
    marginTop: 12,
    padding: 10,
    backgroundColor: "#FFF3CD",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#FFC107",
  },
  debtWarningText: {
    fontSize: 13,
    color: "#856404",
    fontWeight: "600",
  },
  // Dark mode styles
  containerDark: {
    backgroundColor: "#000",
  },
  cardDark: {
    backgroundColor: "#1c1c1e",
  },
  textDark: {
    color: "#fff",
  },
  textSecondaryDark: {
    color: "#aaa",
  },
  debtWarningDark: {
    backgroundColor: "#2c2c2e",
    borderLeftColor: "#FFA500",
  },
  categoryRowDark: {
    borderBottomColor: "#333",
  },
});
