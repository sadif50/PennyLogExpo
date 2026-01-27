import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@/src/context/AuthContext";
import { useExpenses } from "@/src/context/ExpenseContext";
import { useSettings } from "@/src/context/SettingsContext";
import { Currency, CURRENCY_SYMBOLS } from "@/src/types/settings";
import { formatCurrency } from "@/src/utils/calculations";
import { getCurrentMonthKey } from "@/src/utils/date";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { settings, updateBudget, addDeposit, setDeposit, updateCurrency } =
    useSettings();
  const { getMonthlySummary } = useExpenses();
  const { signOut } = useAuth();
  const [budgetInput, setBudgetInput] = useState(
    settings.monthlyBudget.toString(),
  );
  const [depositInput, setDepositInput] = useState("");
  const [isAddingDeposit, setIsAddingDeposit] = useState(false);

  const currencySymbol = CURRENCY_SYMBOLS[settings.currency] || "৳";
  const currencies: { code: Currency; name: string }[] = [
    { code: "BDT", name: "Bangladeshi Taka (৳)" },
    { code: "USD", name: "US Dollar ($)" },
    { code: "EUR", name: "Euro (€)" },
    { code: "GBP", name: "British Pound (£)" },
    { code: "INR", name: "Indian Rupee (₹)" },
    { code: "JPY", name: "Japanese Yen (¥)" },
  ];

  // Calculate current balance (deposit - monthly expenses)
  const currentMonth = getCurrentMonthKey();
  const monthlySummary = getMonthlySummary(currentMonth);
  const currentBalance = settings.depositBalance - monthlySummary.total;

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const handleUpdateBudget = async () => {
    const budget = parseFloat(budgetInput);
    if (isNaN(budget) || budget < 0) {
      Alert.alert("Invalid Input", "Please enter a valid budget amount");
      return;
    }

    try {
      await updateBudget(budget);
      Alert.alert("Success", "Monthly budget updated successfully");
    } catch {
      Alert.alert("Error", "Failed to update budget");
    }
  };

  const handleAddDeposit = async () => {
    const amount = parseFloat(depositInput);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert("Invalid Input", "Please enter a valid amount");
      return;
    }

    try {
      await addDeposit(amount);
      setDepositInput("");
      setIsAddingDeposit(false);
      Alert.alert(
        "Success",
        `${formatCurrency(amount, currencySymbol)} added to deposit balance`,
      );
    } catch {
      Alert.alert("Error", "Failed to add deposit");
    }
  };

  const handleCurrencyChange = async (currency: Currency) => {
    try {
      await updateCurrency(currency);
      Alert.alert("Success", "Currency updated successfully");
    } catch {
      Alert.alert("Error", "Failed to update currency");
    }
  };

  const handleSetDeposit = async () => {
    const balance = parseFloat(depositInput);
    if (isNaN(balance) || balance < 0) {
      Alert.alert("Invalid Input", "Please enter a valid balance");
      return;
    }

    try {
      await setDeposit(balance);
      setDepositInput("");
      setIsAddingDeposit(false);
      Alert.alert("Success", "Deposit balance updated successfully");
    } catch {
      Alert.alert("Error", "Failed to update deposit balance");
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
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Monthly Budget
          </Text>
          <Text
            style={[
              styles.sectionDescription,
              isDark && styles.textSecondaryDark,
            ]}
          >
            Set your monthly spending limit
          </Text>

          <View style={[styles.card, isDark && styles.cardDark]}>
            <Text style={[styles.label, isDark && styles.textDark]}>
              Budget Amount
            </Text>
            <View
              style={[
                styles.inputContainer,
                isDark && styles.inputContainerDark,
              ]}
            >
              <Text style={[styles.currencySymbol, isDark && styles.textDark]}>
                {currencySymbol}
              </Text>
              <TextInput
                style={[styles.input, isDark && styles.inputDark]}
                value={budgetInput}
                onChangeText={setBudgetInput}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={isDark ? "#888" : "#999"}
              />
            </View>
            <TouchableOpacity
              style={styles.button}
              onPress={handleUpdateBudget}
            >
              <Text style={styles.buttonText}>Update Budget</Text>
            </TouchableOpacity>

            <View style={styles.infoRow}>
              <Text
                style={[styles.infoLabel, isDark && styles.textSecondaryDark]}
              >
                Current Budget:
              </Text>
              <Text style={[styles.infoValue, isDark && styles.textDark]}>
                {formatCurrency(settings.monthlyBudget, currencySymbol)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Deposit Balance (Cash in Hand)
          </Text>
          <Text
            style={[
              styles.sectionDescription,
              isDark && styles.textSecondaryDark,
            ]}
          >
            Track your available cash or deposit balance
          </Text>

          <View style={[styles.card, isDark && styles.cardDark]}>
            <View style={styles.balanceDisplayContainer}>
              <View style={styles.balanceItem}>
                <Text
                  style={[
                    styles.balanceLabel,
                    isDark && styles.textSecondaryDark,
                  ]}
                >
                  Total Deposit
                </Text>
                <Text style={[styles.balanceAmount, isDark && styles.textDark]}>
                  {formatCurrency(settings.depositBalance, currencySymbol)}
                </Text>
              </View>
              <View
                style={[
                  styles.balanceDivider,
                  isDark && styles.balanceDividerDark,
                ]}
              />
              <View style={styles.balanceItem}>
                <Text
                  style={[
                    styles.balanceLabel,
                    isDark && styles.textSecondaryDark,
                  ]}
                >
                  Current Balance
                </Text>
                <Text
                  style={[
                    styles.balanceAmount,
                    currentBalance < 0
                      ? styles.balanceNegative
                      : styles.balancePositive,
                  ]}
                >
                  {formatCurrency(currentBalance, currencySymbol)}
                </Text>
              </View>
            </View>

            {!isAddingDeposit ? (
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.button, styles.buttonSecondary]}
                  onPress={() => setIsAddingDeposit(true)}
                >
                  <Text style={styles.buttonTextSecondary}>Add Deposit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.buttonSecondary]}
                  onPress={() => {
                    setDepositInput(settings.depositBalance.toString());
                    setIsAddingDeposit(true);
                  }}
                >
                  <Text style={styles.buttonTextSecondary}>Set Balance</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text style={[styles.label, isDark && styles.textDark]}>
                  Amount
                </Text>
                <View
                  style={[
                    styles.inputContainer,
                    isDark && styles.inputContainerDark,
                  ]}
                >
                  <Text
                    style={[styles.currencySymbol, isDark && styles.textDark]}
                  >
                    {currencySymbol}
                  </Text>
                  <TextInput
                    style={[styles.input, isDark && styles.inputDark]}
                    value={depositInput}
                    onChangeText={setDepositInput}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    placeholderTextColor={isDark ? "#888" : "#999"}
                    autoFocus
                  />
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.button, styles.buttonSmall]}
                    onPress={handleAddDeposit}
                  >
                    <Text style={styles.buttonText}>Add</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.button, styles.buttonSmall]}
                    onPress={handleSetDeposit}
                  >
                    <Text style={styles.buttonText}>Set</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.button,
                      styles.buttonSmall,
                      styles.buttonCancel,
                    ]}
                    onPress={() => {
                      setDepositInput("");
                      setIsAddingDeposit(false);
                    }}
                  >
                    <Text style={styles.buttonTextCancel}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Currency
          </Text>
          <Text
            style={[
              styles.sectionDescription,
              isDark && styles.textSecondaryDark,
            ]}
          >
            Choose your preferred currency
          </Text>

          <View style={[styles.card, isDark && styles.cardDark]}>
            {currencies.map((item) => (
              <TouchableOpacity
                key={item.code}
                style={[
                  styles.currencyOption,
                  isDark && styles.currencyOptionDark,
                  settings.currency === item.code &&
                    styles.currencyOptionSelected,
                ]}
                onPress={() => handleCurrencyChange(item.code)}
              >
                <View style={styles.currencyOptionContent}>
                  <Text
                    style={[
                      styles.currencySymbolLarge,
                      isDark && styles.textDark,
                    ]}
                  >
                    {CURRENCY_SYMBOLS[item.code]}
                  </Text>
                  <Text
                    style={[styles.currencyName, isDark && styles.textDark]}
                  >
                    {item.name}
                  </Text>
                </View>
                {settings.currency === item.code && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            About
          </Text>
          <View style={[styles.card, isDark && styles.cardDark]}>
            <Text style={[styles.aboutText, isDark && styles.textDark]}>
              • Monthly Budget: Set a spending limit for the month
            </Text>
            <Text style={[styles.aboutText, isDark && styles.textDark]}>
              • Deposit Balance: Track cash in hand or money bag
            </Text>
            <Text style={[styles.aboutText, isDark && styles.textDark]}>
              • Add Deposit: Increases your current balance
            </Text>
            <Text style={[styles.aboutText, isDark && styles.textDark]}>
              • Set Balance: Replaces current balance with new amount
            </Text>
            <Text style={[styles.aboutText, isDark && styles.textDark]}>
              • Sync Button: Syncs your data with the cloud server
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.signOutButton}
            onPress={handleSignOut}
          >
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.footerLink}
          onPress={() =>
            Linking.openURL("https://www.linkedin.com/in/sadif50/")
          }
        >
          <Text style={[styles.footerText, isDark && styles.textSecondaryDark]}>
            Made with <Text style={styles.loveIcon}>❤️</Text> by S M SUJAN
          </Text>
          <Text
            style={[styles.footerSubText, isDark && styles.textTertiaryDark]}
          >
            Learn more about him
          </Text>
        </TouchableOpacity>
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
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1a1a1a",
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: "#1a1a1a",
    paddingVertical: 12,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonSecondary: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#007AFF",
  },
  buttonTextSecondary: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 8,
  },
  buttonSmall: {
    flex: 1,
  },
  buttonCancel: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#e0e0e0",
  },
  buttonTextCancel: {
    color: "#666",
    fontSize: 16,
    fontWeight: "600",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  infoLabel: {
    fontSize: 15,
    color: "#666",
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#007AFF",
  },
  balanceDisplayContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 20,
    marginBottom: 16,
  },
  balanceItem: {
    flex: 1,
    alignItems: "center",
  },
  balanceDivider: {
    width: 1,
    height: 60,
    backgroundColor: "#e0e0e0",
    marginHorizontal: 12,
  },
  balanceDisplay: {
    alignItems: "center",
    paddingVertical: 20,
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    fontWeight: "500",
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: "700",
    color: "#007AFF",
  },
  balancePositive: {
    color: "#34C759",
  },
  balanceNegative: {
    color: "#FF3B30",
  },
  currencyOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: "#f8f8f8",
    borderWidth: 2,
    borderColor: "transparent",
  },
  currencyOptionSelected: {
    backgroundColor: "rgba(0, 122, 255, 0.1)",
    borderColor: "#007AFF",
  },
  currencyOptionContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  currencySymbolLarge: {
    fontSize: 28,
    fontWeight: "700",
  },
  currencyName: {
    fontSize: 16,
    color: "#1a1a1a",
    fontWeight: "600",
  },
  checkmark: {
    fontSize: 24,
    color: "#007AFF",
    fontWeight: "700",
  },
  aboutText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
    marginBottom: 8,
  },
  signOutButton: {
    backgroundColor: "#FF3B30",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  signOutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footerLink: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 8,
  },
  footerText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  footerSubText: {
    fontSize: 12,
    color: "#007AFF",
    fontWeight: "500",
    marginTop: 4,
  },
  loveIcon: {
    color: "#FF3B30",
    fontSize: 16,
  },
  // Dark mode styles
  inputDark: {
    color: "#fff",
  },
  containerDark: {
    backgroundColor: "#000",
  },
  scrollViewDark: {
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
  textTertiaryDark: {
    color: "#888",
  },
  balanceDividerDark: {
    backgroundColor: "#333",
  },
  currencyOptionDark: {
    backgroundColor: "#2c2c2e",
  },
  inputContainerDark: {
    backgroundColor: "#2c2c2e",
  },
});
