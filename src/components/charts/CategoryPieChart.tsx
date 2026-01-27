import { useColorScheme } from "@/hooks/use-color-scheme";
import { CategoryTotal } from "@/src/types/expense";
import { formatCurrency } from "@/src/utils/calculations";
import { CATEGORY_COLORS } from "@/src/utils/constants";
import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { PieChart } from "react-native-chart-kit";

interface CategoryPieChartProps {
  categoryTotals: CategoryTotal[];
  title?: string;
}

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({
  categoryTotals,
  title = "Category Distribution",
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  if (categoryTotals.length === 0) {
    return (
      <View style={[styles.emptyContainer, isDark && styles.containerDark]}>
        <Text style={[styles.emptyText, isDark && styles.textSecondaryDark]}>
          No data to display
        </Text>
      </View>
    );
  }

  const chartData = categoryTotals.map((item) => ({
    name: item.category,
    amount: item.amount,
    color: CATEGORY_COLORS[item.category],
    legendFontColor: isDark ? "#aaa" : "#666",
    legendFontSize: 13,
  }));

  const screenWidth = Dimensions.get("window").width;

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Text style={[styles.title, isDark && styles.textDark]}>{title}</Text>
      <PieChart
        data={chartData}
        width={screenWidth - 40}
        height={220}
        chartConfig={{
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
        }}
        accessor="amount"
        backgroundColor="transparent"
        paddingLeft="15"
        hasLegend={true}
        center={[10, 0]}
      />
      <View style={styles.legendContainer}>
        {categoryTotals.map((item) => (
          <View key={item.category} style={styles.legendItem}>
            <View
              style={[
                styles.legendColor,
                { backgroundColor: CATEGORY_COLORS[item.category] },
              ]}
            />
            <Text
              style={[styles.legendText, isDark && styles.textSecondaryDark]}
            >
              {item.category}: {formatCurrency(item.amount)} (
              {item.percentage.toFixed(1)}%)
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 16,
  },
  emptyContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 40,
    alignItems: "center",
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
  legendContainer: {
    marginTop: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  legendText: {
    fontSize: 13,
    color: "#666",
  },
  containerDark: {
    backgroundColor: "#1c1c1e",
  },
  textDark: {
    color: "#fff",
  },
  textSecondaryDark: {
    color: "#aaa",
  },
});
