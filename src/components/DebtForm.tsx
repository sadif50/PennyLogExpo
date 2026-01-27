/**
 * Debt Form Component
 * Form for adding new debt transactions
 */

import { useColorScheme } from "@/hooks/use-color-scheme";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { DebtType, NewDebtTransaction } from "../types/debt";

interface DebtFormProps {
  onSubmit: (debt: NewDebtTransaction) => Promise<void>;
  onCancel?: () => void;
}

export const DebtForm: React.FC<DebtFormProps> = ({ onSubmit, onCancel }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [type, setType] = useState<DebtType>("GIVEN");
  const [amount, setAmount] = useState("");
  const [personName, setPersonName] = useState("");
  const [date, setDate] = useState(new Date());
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [note, setNote] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDueDatePicker, setShowDueDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    // Validation
    if (!personName.trim()) {
      Alert.alert("Error", "Please enter the person's name");
      return;
    }

    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    try {
      setIsSubmitting(true);

      const newDebt: NewDebtTransaction = {
        type,
        amount: amountNum,
        personName: personName.trim(),
        date: date.toISOString(),
        dueDate: dueDate?.toISOString(),
        note: note.trim() || undefined,
      };

      await onSubmit(newDebt);

      // Reset form
      setAmount("");
      setPersonName("");
      setDate(new Date());
      setDueDate(undefined);
      setNote("");

      Alert.alert(
        "Success",
        type === "GIVEN"
          ? "Money given recorded successfully"
          : "Money taken recorded successfully",
      );
    } catch (error) {
      Alert.alert("Error", "Failed to add debt transaction");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      showsVerticalScrollIndicator={false}
    >
      {/* Type Selector */}
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.label, isDark && styles.labelDark]}>
          Transaction Type
        </Text>
        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              type === "GIVEN" && styles.typeButtonActive,
            ]}
            onPress={() => setType("GIVEN")}
          >
            <Text
              style={[
                styles.typeButtonText,
                type === "GIVEN" && styles.typeButtonTextActive,
              ]}
            >
              ↑ Money Given (Lent)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.typeButton,
              type === "TAKEN" && styles.typeButtonActive,
            ]}
            onPress={() => setType("TAKEN")}
          >
            <Text
              style={[
                styles.typeButtonText,
                type === "TAKEN" && styles.typeButtonTextActive,
              ]}
            >
              ↓ Money Taken (Borrowed)
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.hint, isDark && styles.hintDark]}>
          {type === "GIVEN"
            ? "You are lending money to someone"
            : "You are borrowing money from someone"}
        </Text>
      </View>

      {/* Person Name */}
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.label, isDark && styles.labelDark]}>
          Person Name *
        </Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={personName}
          onChangeText={setPersonName}
          placeholder={
            type === "GIVEN"
              ? "Who did you give money to?"
              : "Who did you borrow from?"
          }
          placeholderTextColor={isDark ? "#888" : "#999"}
        />
      </View>

      {/* Amount */}
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.label, isDark && styles.labelDark]}>
          Amount (৳) *
        </Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor={isDark ? "#888" : "#999"}
          keyboardType="decimal-pad"
        />
      </View>

      {/* Date */}
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.label, isDark && styles.labelDark]}>
          Transaction Date *
        </Text>
        <TouchableOpacity
          style={[styles.dateButton, isDark && styles.dateButtonDark]}
          onPress={() => setShowDatePicker(true)}
        >
          <Text
            style={[styles.dateButtonText, isDark && styles.dateButtonTextDark]}
          >
            {dayjs(date).format("MMM D, YYYY")}
          </Text>
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, selectedDate) => {
              setShowDatePicker(Platform.OS === "ios");
              if (selectedDate) {
                setDate(selectedDate);
              }
            }}
            maximumDate={new Date()}
          />
        )}
      </View>

      {/* Due Date */}
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.label, isDark && styles.labelDark]}>
          Due Date (Optional)
        </Text>
        {dueDate ? (
          <View style={styles.dueDateContainer}>
            <TouchableOpacity
              style={[styles.dateButton, isDark && styles.dateButtonDark]}
              onPress={() => setShowDueDatePicker(true)}
            >
              <Text
                style={[
                  styles.dateButtonText,
                  isDark && styles.dateButtonTextDark,
                ]}
              >
                {dayjs(dueDate).format("MMM D, YYYY")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.clearButton, isDark && styles.clearButtonDark]}
              onPress={() => setDueDate(undefined)}
            >
              <Text
                style={[
                  styles.clearButtonText,
                  isDark && styles.clearButtonTextDark,
                ]}
              >
                Clear
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.addDueDateButton,
              isDark && styles.addDueDateButtonDark,
            ]}
            onPress={() => {
              setDueDate(new Date());
              setShowDueDatePicker(true);
            }}
          >
            <Text
              style={[
                styles.addDueDateButtonText,
                isDark && styles.addDueDateButtonTextDark,
              ]}
            >
              + Set Due Date
            </Text>
          </TouchableOpacity>
        )}
        {showDueDatePicker && dueDate && (
          <DateTimePicker
            value={dueDate}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, selectedDate) => {
              setShowDueDatePicker(Platform.OS === "ios");
              if (selectedDate) {
                setDueDate(selectedDate);
              }
            }}
            minimumDate={new Date()}
          />
        )}
      </View>

      {/* Note */}
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.label, isDark && styles.labelDark]}>
          Note (Optional)
        </Text>
        <TextInput
          style={[styles.input, styles.textArea, isDark && styles.inputDark]}
          value={note}
          onChangeText={setNote}
          placeholder="Add a note or description..."
          placeholderTextColor={isDark ? "#888" : "#999"}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        style={[
          styles.submitButton,
          isSubmitting && styles.submitButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={isSubmitting}
      >
        <Text style={styles.submitButtonText}>
          {isSubmitting ? "Adding..." : "Add Debt Transaction"}
        </Text>
      </TouchableOpacity>

      {onCancel && (
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  section: {
    padding: 16,
    backgroundColor: "#fff",
    marginBottom: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: "#666",
    marginTop: 6,
    fontStyle: "italic",
  },
  typeSelector: {
    flexDirection: "row",
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
    borderWidth: 2,
    borderColor: "#e0e0e0",
    alignItems: "center",
  },
  typeButtonActive: {
    backgroundColor: "#E3F2FD",
    borderColor: "#2196F3",
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  typeButtonTextActive: {
    color: "#2196F3",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
  },
  dateButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dueDateContainer: {
    flexDirection: "row",
    gap: 8,
  },
  clearButton: {
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: "center",
  },
  clearButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
  },
  addDueDateButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#f9f9f9",
    borderStyle: "dashed",
  },
  addDueDateButtonText: {
    fontSize: 16,
    color: "#2196F3",
    fontWeight: "500",
  },
  submitButton: {
    backgroundColor: "#2196F3",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    margin: 16,
    marginBottom: 8,
  },
  submitButtonDisabled: {
    backgroundColor: "#B0BEC5",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  cancelButton: {
    backgroundColor: "#f5f5f5",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "600",
  },
  // Dark mode styles
  containerDark: {
    backgroundColor: "#000",
  },
  sectionDark: {
    backgroundColor: "#1c1c1e",
  },
  labelDark: {
    color: "#fff",
  },
  hintDark: {
    color: "#888",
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
  dateButtonTextDark: {
    color: "#fff",
  },
  clearButtonDark: {
    backgroundColor: "#2c2c2e",
  },
  clearButtonTextDark: {
    color: "#aaa",
  },
  addDueDateButtonDark: {
    backgroundColor: "#2c2c2e",
    borderColor: "#444",
  },
  addDueDateButtonTextDark: {
    color: "#64B5F6",
  },
});
