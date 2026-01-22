import { ExpenseForm } from "@/src/components/ExpenseForm";
import { useExpenses } from "@/src/context/ExpenseContext";
import { router } from "expo-router";
import React from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";

export default function AddExpenseScreen() {
  const { addExpense } = useExpenses();

  const handleSubmit = async (data: {
    title: string;
    amount: number;
    category: any;
    date: string;
    note?: string;
  }) => {
    try {
      await addExpense(data);
      Alert.alert("Success", "Expense added successfully!", [
        {
          text: "OK",
          onPress: () => router.push("/"),
        },
      ]);
    } catch {
      Alert.alert("Error", "Failed to add expense. Please try again.");
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <ExpenseForm onSubmit={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  contentContainer: {
    paddingBottom: 40,
  },
});
