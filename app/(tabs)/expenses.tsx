import { useColorScheme } from "@/hooks/use-color-scheme";
import { ExpenseItem } from "@/src/components/ExpenseItem";
import { useExpenses } from "@/src/context/ExpenseContext";
import { useSettings } from "@/src/context/SettingsContext";
import { Expense } from "@/src/types/expense";
import { CURRENCY_SYMBOLS } from "@/src/types/settings";
import { formatCurrency } from "@/src/utils/calculations";
import {
  isThisMonth,
  isThisWeek,
  isThisYear,
  isToday,
  isYesterday,
} from "@/src/utils/date";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type FilterType = "all" | "today" | "yesterday" | "week" | "month" | "year";

export default function ExpensesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { expenses, deleteExpense, isLoading } = useExpenses();
  const { settings } = useSettings();
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency] || "৳";
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("all");

  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "today", label: "Today" },
    { key: "yesterday", label: "Yesterday" },
    { key: "week", label: "This Week" },
    { key: "month", label: "This Month" },
    { key: "year", label: "This Year" },
  ];

  const filteredExpenses = expenses.filter((exp) => {
    switch (selectedFilter) {
      case "today":
        return isToday(exp.date);
      case "yesterday":
        return isYesterday(exp.date);
      case "week":
        return isThisWeek(exp.date);
      case "month":
        return isThisMonth(exp.date);
      case "year":
        return isThisYear(exp.date);
      case "all":
      default:
        return true;
    }
  });

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Expense",
      "Are you sure you want to delete this expense?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteExpense(id);
            } catch {
              Alert.alert("Error", "Failed to delete expense.");
            }
          },
        },
      ],
    );
  };

  const renderExpense = ({ item }: { item: Expense }) => (
    <ExpenseItem
      expense={item}
      onDelete={handleDelete}
      currencySymbol={currencySymbol}
    />
  );

  const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <View
        style={[styles.filterContainer, isDark && styles.filterContainerDark]}
      >
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => {
            const isSelected = selectedFilter === item.key;
            return (
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  isDark && styles.filterButtonDark,
                  isSelected && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedFilter(item.key)}
              >
                <Text
                  style={[
                    styles.filterText,
                    isDark && styles.textDark,
                    isSelected && styles.filterTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {filteredExpenses.length > 0 && (
        <View
          style={[styles.totalContainer, isDark && styles.totalContainerDark]}
        >
          <Text style={[styles.totalLabel, isDark && styles.textDark]}>
            Total:
          </Text>
          <Text style={styles.totalAmount}>
            {formatCurrency(total, currencySymbol)}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, isDark && styles.textSecondaryDark]}>
            Loading...
          </Text>
        </View>
      ) : filteredExpenses.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, isDark && styles.textSecondaryDark]}>
            No expenses yet
          </Text>
          <Text
            style={[styles.emptySubtext, isDark && styles.textTertiaryDark]}
          >
            Start tracking by adding your first expense
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredExpenses}
          renderItem={renderExpense}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  filterContainer: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  filterList: {
    paddingHorizontal: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: "#007AFF",
  },
  filterText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  filterTextActive: {
    color: "#fff",
  },
  listContainer: {
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: "#999",
    fontWeight: "500",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#ccc",
  },
  totalContainer: {
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#007AFF",
  },
  containerDark: {
    backgroundColor: "#000",
  },
  filterContainerDark: {
    backgroundColor: "#1c1c1e",
    borderBottomColor: "#333",
  },
  filterButtonDark: {
    backgroundColor: "#2c2c2e",
  },
  totalContainerDark: {
    backgroundColor: "#1c1c1e",
    borderBottomColor: "#333",
  },
  textDark: {
    color: "#fff",
  },
  textSecondaryDark: {
    color: "#aaa",
  },
  textTertiaryDark: {
    color: "#888",
  },
});
