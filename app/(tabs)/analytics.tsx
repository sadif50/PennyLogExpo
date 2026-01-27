import { useColorScheme } from "@/hooks/use-color-scheme";
import { CategoryPieChart } from "@/src/components/charts/CategoryPieChart";
import { MonthlyBarChart } from "@/src/components/charts/MonthlyBarChart";
import { SummaryCard } from "@/src/components/SummaryCard";
import { useExpenses } from "@/src/context/ExpenseContext";
import {
  getCategoryTotals,
  getMonthlyTotalsForYear,
  getUniqueYears,
} from "@/src/utils/calculations";
import { getCurrentMonthKey, getCurrentYear } from "@/src/utils/date";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AnalyticsScreen() {
  const { getMonthlySummary, getYearlySummary, expenses } = useExpenses();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const years = getUniqueYears(expenses);
  const [selectedYear, setSelectedYear] = useState(getCurrentYear());

  const currentMonth = getCurrentMonthKey();
  const monthlySummary = getMonthlySummary(currentMonth);
  const yearlySummary = getYearlySummary(selectedYear);

  const monthlyCategoryTotals = getCategoryTotals(
    monthlySummary.byCategory,
    monthlySummary.total,
  );

  const yearlyCategoryTotals = getCategoryTotals(
    yearlySummary.byCategory,
    yearlySummary.total,
  );

  const monthlyData = getMonthlyTotalsForYear(expenses, selectedYear);

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Current Month Overview
        </Text>
        <SummaryCard
          title="Total Spent This Month"
          amount={monthlySummary.total}
          subtitle={`${monthlySummary.count} transactions`}
          color="#007AFF"
        />
        <CategoryPieChart
          categoryTotals={monthlyCategoryTotals}
          title="Monthly Category Breakdown"
        />
      </View>

      <View style={styles.section}>
        <View style={styles.yearHeader}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Yearly Analytics
          </Text>
          {years.length > 1 && (
            <View style={styles.yearSelector}>
              {years.map((year) => (
                <TouchableOpacity
                  key={year}
                  style={[
                    styles.yearButton,
                    isDark && styles.yearButtonDark,
                    selectedYear === year && styles.yearButtonActive,
                  ]}
                  onPress={() => setSelectedYear(year)}
                >
                  <Text
                    style={[
                      styles.yearText,
                      isDark && styles.textDark,
                      selectedYear === year && styles.yearTextActive,
                    ]}
                  >
                    {year}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <SummaryCard
          title={`Total Spent in ${selectedYear}`}
          amount={yearlySummary.total}
          subtitle={`${yearlySummary.count} transactions`}
          color="#34C759"
        />

        <CategoryPieChart
          categoryTotals={yearlyCategoryTotals}
          title={`${selectedYear} Category Breakdown`}
        />

        <MonthlyBarChart
          data={monthlyData}
          title={`${selectedYear} Monthly Spending`}
        />
      </View>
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
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 16,
  },
  yearHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  yearSelector: {
    flexDirection: "row",
  },
  yearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#e0e0e0",
    marginLeft: 8,
  },
  yearButtonActive: {
    backgroundColor: "#007AFF",
  },
  yearText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  yearTextActive: {
    color: "#fff",
  },
  containerDark: {
    backgroundColor: "#000",
  },
  textDark: {
    color: "#fff",
  },
  yearButtonDark: {
    backgroundColor: "#2c2c2e",
  },
});
