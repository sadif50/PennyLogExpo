import { ExpenseItem } from "@/src/components/ExpenseItem";
import { useExpenses } from "@/src/context/ExpenseContext";
import { Expense } from "@/src/types/expense";
import { getUniqueMonths } from "@/src/utils/calculations";
import { getMonthName, isInMonth } from "@/src/utils/date";
import React, { useState } from "react";
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function ExpensesScreen() {
  const { expenses, deleteExpense, isLoading } = useExpenses();
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const months = getUniqueMonths(expenses);
  const displayMonth = selectedMonth || (months.length > 0 ? months[0] : null);

  const filteredExpenses = displayMonth
    ? expenses.filter((exp) => isInMonth(exp.date, displayMonth))
    : expenses;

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
    <ExpenseItem expense={item} onDelete={handleDelete} />
  );

  return (
    <View style={styles.container}>
      {months.length > 0 && (
        <View style={styles.filterContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[null, ...months]}
            keyExtractor={(item) => item || "all"}
            renderItem={({ item }) => {
              const isSelected = displayMonth === item;
              return (
                <TouchableOpacity
                  style={[
                    styles.filterButton,
                    isSelected && styles.filterButtonActive,
                  ]}
                  onPress={() => setSelectedMonth(item)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      isSelected && styles.filterTextActive,
                    ]}
                  >
                    {item ? getMonthName(item) : "All"}
                  </Text>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.filterList}
          />
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Loading...</Text>
        </View>
      ) : filteredExpenses.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No expenses yet</Text>
          <Text style={styles.emptySubtext}>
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
});
