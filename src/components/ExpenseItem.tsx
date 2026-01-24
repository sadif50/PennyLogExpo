import { Expense } from "@/src/types/expense";
import { formatCurrency } from "@/src/utils/calculations";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/src/utils/constants";
import { formatDate } from "@/src/utils/date";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface ExpenseItemProps {
  expense: Expense;
  onDelete?: (id: string) => void;
  currencySymbol?: string;
}

export const ExpenseItem: React.FC<ExpenseItemProps> = ({
  expense,
  onDelete,
  currencySymbol = "৳",
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: CATEGORY_COLORS[expense.category] + "20" },
          ]}
        >
          <Text style={styles.icon}>{CATEGORY_ICONS[expense.category]}</Text>
        </View>
        <View style={styles.details}>
          <Text style={styles.category}>{expense.title}</Text>
          <Text style={styles.date}>
            {expense.category} • {formatDate(expense.date)}
          </Text>
          {expense.note && <Text style={styles.note}>{expense.note}</Text>}
        </View>
      </View>
      <View style={styles.rightSection}>
        <Text style={styles.amount}>
          {formatCurrency(expense.amount, currencySymbol)}
        </Text>
        {onDelete && (
          <TouchableOpacity
            onPress={() => onDelete(expense.id)}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  details: {
    flex: 1,
  },
  category: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 2,
  },
  date: {
    fontSize: 13,
    color: "#666",
  },
  note: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  rightSection: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  deleteButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  deleteText: {
    fontSize: 12,
    color: "#FF3B30",
    fontWeight: "500",
  },
});
