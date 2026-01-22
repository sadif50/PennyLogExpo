import { Category } from "../types/expense";

export const CATEGORIES: Category[] = [
  "Food",
  "Transport",
  "Rent",
  "Shopping",
  "Bills",
  "Essentials",
  "Others",
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: "#FF6B6B",
  Transport: "#4ECDC4",
  Rent: "#45B7D1",
  Shopping: "#FFA07A",
  Bills: "#98D8C8",
  Essentials: "#9B59B6",
  Others: "#C7CEEA",
};

export const CATEGORY_ICONS: Record<Category, string> = {
  Food: "🍔",
  Transport: "🚗",
  Rent: "🏠",
  Shopping: "🛍️",
  Bills: "💡",
  Essentials: "⭐",
  Others: "📌",
};

export const STORAGE_KEY = "@pennylog_expenses";

export const CHART_CONFIG = {
  backgroundColor: "#ffffff",
  backgroundGradientFrom: "#ffffff",
  backgroundGradientTo: "#ffffff",
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: "6",
    strokeWidth: "2",
    stroke: "#007AFF",
  },
};
