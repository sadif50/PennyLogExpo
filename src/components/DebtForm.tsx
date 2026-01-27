/**
 * Debt Form Component
 * Form for adding new debt transactions
 */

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
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Type Selector */}
      <View style={styles.section}>
        <Text style={styles.label}>Transaction Type</Text>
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
        <Text style={styles.hint}>
          {type === "GIVEN"
            ? "You are lending money to someone"
            : "You are borrowing money from someone"}
        </Text>
      </View>

      {/* Person Name */}
      <View style={styles.section}>
        <Text style={styles.label}>Person Name *</Text>
        <TextInput
          style={styles.input}
          value={personName}
          onChangeText={setPersonName}
          placeholder={
            type === "GIVEN"
              ? "Who did you give money to?"
              : "Who did you borrow from?"
          }
          placeholderTextColor="#999"
        />
      </View>

      {/* Amount */}
      <View style={styles.section}>
        <Text style={styles.label}>Amount (৳) *</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor="#999"
          keyboardType="decimal-pad"
        />
      </View>

      {/* Date */}
      <View style={styles.section}>
        <Text style={styles.label}>Transaction Date *</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateButtonText}>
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
      <View style={styles.section}>
        <Text style={styles.label}>Due Date (Optional)</Text>
        {dueDate ? (
          <View style={styles.dueDateContainer}>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDueDatePicker(true)}
            >
              <Text style={styles.dateButtonText}>
                {dayjs(dueDate).format("MMM D, YYYY")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setDueDate(undefined)}
            >
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.addDueDateButton}
            onPress={() => {
              setDueDate(new Date());
              setShowDueDatePicker(true);
            }}
          >
            <Text style={styles.addDueDateButtonText}>+ Set Due Date</Text>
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
      <View style={styles.section}>
        <Text style={styles.label}>Note (Optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={note}
          onChangeText={setNote}
          placeholder="Add a note or description..."
          placeholderTextColor="#999"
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
});
