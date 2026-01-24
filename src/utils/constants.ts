import { Category } from "../types/expense";

export const CATEGORIES: Category[] = [
  "Food",
  "Groceries",
  "Transport",
  "Rent",
  "Bills",
  "Shopping",
  "Medicine",
  "Health",
  "Education",
  "Entertainment",
  "Donation",
  "Essentials",
  "Others",
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: "#FF6B6B",
  Groceries: "#66BB6A",
  Transport: "#4ECDC4",
  Rent: "#45B7D1",
  Bills: "#98D8C8",
  Shopping: "#FFA07A",
  Medicine: "#EF5350",
  Health: "#EC407A",
  Education: "#5C6BC0",
  Entertainment: "#AB47BC",
  Donation: "#FFA726",
  Essentials: "#9B59B6",
  Others: "#C7CEEA",
};

export const CATEGORY_ICONS: Record<Category, string> = {
  Food: "🍔",
  Groceries: "🛒",
  Transport: "🚗",
  Rent: "🏠",
  Bills: "💡",
  Shopping: "🛍️",
  Medicine: "💊",
  Health: "🏥",
  Education: "📚",
  Entertainment: "🎬",
  Donation: "🤲",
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
