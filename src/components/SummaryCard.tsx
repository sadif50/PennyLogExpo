import { useColorScheme } from "@/hooks/use-color-scheme";
import { formatCurrency } from "@/src/utils/calculations";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface SummaryCardProps {
  title: string;
  amount: number;
  subtitle?: string;
  color?: string;
  currencySymbol?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  amount,
  subtitle,
  color = "#007AFF",
  currencySymbol = "৳",
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View
      style={[
        styles.container,
        { borderLeftColor: color },
        isDark && styles.containerDark,
      ]}
    >
      <Text style={[styles.title, isDark && styles.textSecondaryDark]}>
        {title}
      </Text>
      <Text style={[styles.amount, { color }]}>
        {formatCurrency(amount, currencySymbol)}
      </Text>
      {subtitle && (
        <Text style={[styles.subtitle, isDark && styles.textSecondaryDark]}>
          {subtitle}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    fontWeight: "500",
  },
  amount: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#999",
  },
  // Dark mode styles
  containerDark: {
    backgroundColor: "#1c1c1e",
  },
  textSecondaryDark: {
    color: "#aaa",
  },
});
