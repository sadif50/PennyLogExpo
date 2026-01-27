import { useColorScheme } from "@/hooks/use-color-scheme";
import { Category } from "@/src/types/expense";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CategoryPicker } from "./CategoryPicker";

interface ExpenseFormData {
  title: string;
  amount: string;
  category: Category;
  date: Date;
  note: string;
}

interface ExpenseFormProps {
  onSubmit: (data: {
    title: string;
    amount: number;
    category: Category;
    date: string;
    note?: string;
  }) => void;
  onCancel?: () => void;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({
  onSubmit,
  onCancel,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [formData, setFormData] = useState<ExpenseFormData>({
    title: "",
    amount: "",
    category: "Food",
    date: new Date(),
    note: "",
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleSubmit = () => {
    const title = formData.title.trim();
    const amount = parseFloat(formData.amount);

    if (!title) {
      Alert.alert("Missing Title", "Please enter a title for this expense");
      return;
    }

    if (isNaN(amount) || amount <= 0) {
      Alert.alert(
        "Invalid Amount",
        "Please enter a valid amount greater than 0",
      );
      return;
    }

    onSubmit({
      title,
      amount,
      category: formData.category,
      date: formData.date.toISOString(),
      note: formData.note.trim() || undefined,
    });

    setFormData({
      title: "",
      amount: "",
      category: "Food",
      date: new Date(),
      note: "",
    });
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) {
      setFormData({ ...formData, date: selectedDate });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={[styles.label, isDark && styles.labelDark]}>Title *</Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          placeholder="e.g., Lunch at Cafe"
          placeholderTextColor={isDark ? "#888" : "#999"}
          value={formData.title}
          onChangeText={(text) => setFormData({ ...formData, title: text })}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, isDark && styles.labelDark]}>Amount *</Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          placeholder="0.00"
          placeholderTextColor={isDark ? "#888" : "#999"}
          keyboardType="decimal-pad"
          value={formData.amount}
          onChangeText={(text) => setFormData({ ...formData, amount: text })}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, isDark && styles.labelDark]}>Category</Text>
        <CategoryPicker
          selectedCategory={formData.category}
          onSelectCategory={(category) =>
            setFormData({ ...formData, category })
          }
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, isDark && styles.labelDark]}>Date</Text>
        <TouchableOpacity
          style={[styles.dateButton, isDark && styles.dateButtonDark]}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={[styles.dateText, isDark && styles.dateTextDark]}>
            {formData.date.toLocaleDateString()}
          </Text>
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={formData.date}
            mode="date"
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, isDark && styles.labelDark]}>
          Note (Optional)
        </Text>
        <TextInput
          style={[styles.input, styles.noteInput, isDark && styles.inputDark]}
          placeholder="Add a note..."
          placeholderTextColor={isDark ? "#888" : "#999"}
          value={formData.note}
          onChangeText={(text) => setFormData({ ...formData, note: text })}
          multiline
        />
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitText}>Add Expense</Text>
      </TouchableOpacity>

      {onCancel && (
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  noteInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  dateButton: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  dateText: {
    fontSize: 16,
    color: "#1a1a1a",
  },
  submitButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 12,
  },
  cancelText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "500",
  },
  // Dark mode styles
  labelDark: {
    color: "#fff",
  },
  inputDark: {
    backgroundColor: "#1c1c1e",
    borderColor: "#333",
    color: "#fff",
  },
  dateButtonDark: {
    backgroundColor: "#1c1c1e",
    borderColor: "#333",
  },
  dateTextDark: {
    color: "#fff",
  },
});
