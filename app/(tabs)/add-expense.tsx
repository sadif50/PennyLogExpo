import { useColorScheme } from "@/hooks/use-color-scheme";
import { ExpenseForm } from "@/src/components/ExpenseForm";
import { useExpenses } from "@/src/context/ExpenseContext";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";

export default function AddExpenseScreen() {
  const { addExpense } = useExpenses();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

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
    <KeyboardAvoidingView
      style={[styles.container, isDark && styles.containerDark]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        style={[styles.scrollView, isDark && styles.scrollViewDark]}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <ExpenseForm onSubmit={handleSubmit} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  containerDark: {
    backgroundColor: "#000",
  },
  scrollViewDark: {
    backgroundColor: "#000",
  },
});
