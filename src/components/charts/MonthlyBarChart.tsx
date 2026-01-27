import { useColorScheme } from "@/hooks/use-color-scheme";
import { CHART_CONFIG } from "@/src/utils/constants";
import dayjs from "dayjs";
import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { BarChart } from "react-native-chart-kit";

interface MonthlyBarChartProps {
  data: { month: string; total: number }[];
  title?: string;
}

export const MonthlyBarChart: React.FC<MonthlyBarChartProps> = ({
  data,
  title = "Monthly Spending",
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  if (data.length === 0 || data.every((item) => item.total === 0)) {
    return (
      <View style={[styles.emptyContainer, isDark && styles.containerDark]}>
        <Text style={[styles.emptyText, isDark && styles.textSecondaryDark]}>
          No data to display
        </Text>
      </View>
    );
  }

  const labels = data.map((item) => dayjs(item.month, "YYYY-MM").format("MMM"));
  const amounts = data.map((item) => item.total);

  const screenWidth = Dimensions.get("window").width;

  const chartData = {
    labels,
    datasets: [
      {
        data: amounts.length > 0 ? amounts : [0],
      },
    ],
  };

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Text style={[styles.title, isDark && styles.textDark]}>{title}</Text>
      <BarChart
        data={chartData}
        width={screenWidth - 40}
        height={220}
        yAxisLabel="$"
        yAxisSuffix=""
        chartConfig={{
          ...CHART_CONFIG,
          barPercentage: 0.7,
        }}
        style={styles.chart}
        fromZero
        showValuesOnTopOfBars
      />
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
  chart: {
    borderRadius: 12,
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
