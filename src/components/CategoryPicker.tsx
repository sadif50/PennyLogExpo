import { useColorScheme } from "@/hooks/use-color-scheme";
import { Category } from "@/src/types/expense";
import {
  CATEGORIES,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
} from "@/src/utils/constants";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";

interface CategoryPickerProps {
  selectedCategory: Category;
  onSelectCategory: (category: Category) => void;
}

export const CategoryPicker: React.FC<CategoryPickerProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {CATEGORIES.map((category) => {
        const isSelected = category === selectedCategory;
        return (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              {
                backgroundColor: isSelected
                  ? CATEGORY_COLORS[category]
                  : CATEGORY_COLORS[category] + "20",
              },
            ]}
            onPress={() => onSelectCategory(category)}
          >
            <Text style={styles.icon}>{CATEGORY_ICONS[category]}</Text>
            <Text
              style={[
                styles.categoryText,
                { color: isSelected ? "#fff" : isDark ? "#fff" : "#1a1a1a" },
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  contentContainer: {
    paddingHorizontal: 4,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
  },
  icon: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
