/**
 * Debts Screen
 * Main screen for managing debt transactions
 */

import { useColorScheme } from "@/hooks/use-color-scheme";
import { DebtForm } from "@/src/components/DebtForm";
import { DebtItem } from "@/src/components/DebtItem";
import { DebtSummaryCard } from "@/src/components/DebtSummaryCard";
import { useDebts } from "@/src/context/DebtContext";
import { NewDebtTransaction } from "@/src/types/debt";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type FilterType = "ALL" | "GIVEN" | "TAKEN";
type StatusFilter = "ALL" | "PENDING" | "SETTLED";

export default function DebtsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { debts, isLoading, addDebt, settleDebt, deleteDebt, getSummary } =
    useDebts();

  const [filterType, setFilterType] = useState<FilterType>("ALL");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>("PENDING");
  const [showAddForm, setShowAddForm] = useState(false);

  const summary = getSummary();

  // Filter debts based on selected filters
  const filteredDebts = debts.filter((debt) => {
    if (filterType !== "ALL" && debt.type !== filterType) {
      return false;
    }
    if (filterStatus !== "ALL" && debt.status !== filterStatus) {
      return false;
    }
    return true;
  });

  const handleAddDebt = async (newDebt: NewDebtTransaction) => {
    try {
      await addDebt(newDebt);
      setShowAddForm(false);
    } catch (error) {
      Alert.alert("Error", "Failed to add debt transaction");
    }
  };

  const handleSettleDebt = async (id: string) => {
    try {
      await settleDebt(id);
      Alert.alert("Success", "Debt marked as settled");
    } catch (error) {
      Alert.alert("Error", "Failed to settle debt");
    }
  };

  const handleDeleteDebt = async (id: string) => {
    try {
      await deleteDebt(id);
      Alert.alert("Success", "Debt deleted");
    } catch (error) {
      Alert.alert("Error", "Failed to delete debt");
    }
  };

  const renderHeader = () => (
    <>
      <DebtSummaryCard summary={summary} />

      {/* Filter Buttons */}
      <View
        style={[styles.filterContainer, isDark && styles.filterContainerDark]}
      >
        <Text style={[styles.filterLabel, isDark && styles.textDark]}>
          Type:
        </Text>
        <View style={styles.filterButtons}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              isDark && styles.filterButtonDark,
              filterType === "ALL" && styles.filterButtonActive,
            ]}
            onPress={() => setFilterType("ALL")}
          >
            <Text
              style={[
                styles.filterButtonText,
                isDark && styles.textDark,
                filterType === "ALL" && styles.filterButtonTextActive,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              isDark && styles.filterButtonDark,
              filterType === "GIVEN" && styles.filterButtonActive,
            ]}
            onPress={() => setFilterType("GIVEN")}
          >
            <Text
              style={[
                styles.filterButtonText,
                isDark && styles.textDark,
                filterType === "GIVEN" && styles.filterButtonTextActive,
              ]}
            >
              Given
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              isDark && styles.filterButtonDark,
              filterType === "TAKEN" && styles.filterButtonActive,
            ]}
            onPress={() => setFilterType("TAKEN")}
          >
            <Text
              style={[
                styles.filterButtonText,
                isDark && styles.textDark,
                filterType === "TAKEN" && styles.filterButtonTextActive,
              ]}
            >
              Taken
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={[styles.filterContainer, isDark && styles.filterContainerDark]}
      >
        <Text style={[styles.filterLabel, isDark && styles.textDark]}>
          Status:
        </Text>
        <View style={styles.filterButtons}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              isDark && styles.filterButtonDark,
              filterStatus === "PENDING" && styles.filterButtonActive,
            ]}
            onPress={() => setFilterStatus("PENDING")}
          >
            <Text
              style={[
                styles.filterButtonText,
                isDark && styles.textDark,
                filterStatus === "PENDING" && styles.filterButtonTextActive,
              ]}
            >
              Pending
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              isDark && styles.filterButtonDark,
              filterStatus === "SETTLED" && styles.filterButtonActive,
            ]}
            onPress={() => setFilterStatus("SETTLED")}
          >
            <Text
              style={[
                styles.filterButtonText,
                isDark && styles.textDark,
                filterStatus === "SETTLED" && styles.filterButtonTextActive,
              ]}
            >
              Settled
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              isDark && styles.filterButtonDark,
              filterStatus === "ALL" && styles.filterButtonActive,
            ]}
            onPress={() => setFilterStatus("ALL")}
          >
            <Text
              style={[
                styles.filterButtonText,
                isDark && styles.textDark,
                filterStatus === "ALL" && styles.filterButtonTextActive,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.listHeader, isDark && styles.listHeaderDark]}>
        <Text style={[styles.listHeaderText, isDark && styles.textDark]}>
          {filteredDebts.length} Transaction
          {filteredDebts.length !== 1 ? "s" : ""}
        </Text>
      </View>
    </>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>💰</Text>
      <Text style={[styles.emptyStateTitle, isDark && styles.textDark]}>
        No Debts Found
      </Text>
      <Text style={[styles.emptyStateText, isDark && styles.textSecondaryDark]}>
        {filterStatus === "PENDING" && filterType === "ALL"
          ? "You have no pending debts. Tap the + button to add one."
          : "No debts match your current filters."}
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={[styles.loadingText, isDark && styles.textDark]}>
          Loading debts...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <FlatList
        data={filteredDebts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <DebtItem
              debt={item}
              onSettle={handleSettleDebt}
              onDelete={handleDeleteDebt}
            />
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={
          filteredDebts.length === 0
            ? styles.emptyListContent
            : styles.listContent
        }
      />

      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowAddForm(true)}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      {/* Add Debt Modal */}
      <Modal
        visible={showAddForm}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalHeader, isDark && styles.modalHeaderDark]}>
            <Text style={[styles.modalTitle, isDark && styles.textDark]}>
              Add Debt Transaction
            </Text>
            <TouchableOpacity onPress={() => setShowAddForm(false)}>
              <Text style={[styles.modalClose, isDark && styles.textDark]}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>
          <DebtForm
            onSubmit={handleAddDebt}
            onCancel={() => setShowAddForm(false)}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  listContent: {
    paddingBottom: 80,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 2,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginRight: 12,
  },
  filterButtons: {
    flexDirection: "row",
    gap: 8,
    flex: 1,
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  filterButtonActive: {
    backgroundColor: "#2196F3",
    borderColor: "#2196F3",
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  filterButtonTextActive: {
    color: "#fff",
  },
  listHeader: {
    backgroundColor: "#fff",
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  listHeaderText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  listItem: {
    paddingHorizontal: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingBottom: 100,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  addButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#2196F3",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  addButtonText: {
    fontSize: 32,
    color: "#fff",
    fontWeight: "300",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  modalClose: {
    fontSize: 24,
    color: "#666",
    fontWeight: "300",
  },
  // Dark mode styles
  containerDark: {
    backgroundColor: "#000",
  },
  filterButtonDark: {
    backgroundColor: "#2c2c2e",
  },
  filterContainerDark: {
    backgroundColor: "#1c1c1e",
  },
  listHeaderDark: {
    backgroundColor: "#2c2c2e",
  },
  modalHeaderDark: {
    backgroundColor: "#1c1c1e",
    borderBottomColor: "#333",
  },
  textDark: {
    color: "#fff",
  },
  textSecondaryDark: {
    color: "#aaa",
  },
});
