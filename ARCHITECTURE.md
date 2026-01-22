# 🎯 PennyLog - Architecture Overview

## 📐 Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Expo Router Navigation                  │
│  ┌─────────┬──────────┬────────────┬───────────────┐       │
│  │  Home   │   Add    │  Expenses  │   Analytics   │       │
│  │    🏠   │    ➕     │     📋     │      📊       │       │
│  └─────────┴──────────┴────────────┴───────────────┘       │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    ExpenseContext (Provider)                │
│  ┌───────────────────────────────────────────────────┐     │
│  │  State: expenses[], isLoading                     │     │
│  │  Actions: addExpense, deleteExpense               │     │
│  │  Computed: getMonthlySummary, getYearlySummary    │     │
│  └───────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     AsyncStorage Layer                      │
│  ┌───────────────────────────────────────────────────┐     │
│  │  saveExpenses(expenses[])                         │     │
│  │  loadExpenses() → expenses[]                      │     │
│  │  clearAllExpenses()                               │     │
│  └───────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Device Local Storage                     │
│                  Key: @pennylog_expenses                    │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow

### Adding an Expense

```
User Input (ExpenseForm)
    │
    ├─ Amount (validated)
    ├─ Category (selected)
    ├─ Date (picked)
    └─ Note (optional)
    │
    ▼
ExpenseContext.addExpense()
    │
    ├─ Generate unique ID
    ├─ Add timestamp
    └─ Create Expense object
    │
    ▼
Save to AsyncStorage
    │
    ├─ Serialize to JSON
    └─ Store with key
    │
    ▼
Update UI State (Optimistic)
    │
    ├─ Add to expenses array
    ├─ Re-sort by date
    └─ Trigger re-render
    │
    ▼
Show Success Feedback
    └─ Navigate to Home
```

### Loading Expenses

```
App Initialization
    │
    ▼
ExpenseProvider mounts
    │
    ▼
loadExpenses() called
    │
    ├─ Read from AsyncStorage
    ├─ Parse JSON
    ├─ Validate structure
    └─ Handle errors
    │
    ▼
Update State
    │
    ├─ Set expenses[]
    ├─ Sort by date
    └─ Set isLoading = false
    │
    ▼
UI Renders
    └─ Display expenses
```

## 📦 Component Hierarchy

```
App (_layout.tsx)
├── ExpenseProvider
    ├── ThemeProvider
        ├── Tabs (_layout.tsx)
            ├── Home (index.tsx)
            │   ├── SummaryCard
            │   └── ExpenseItem (×5)
            │
            ├── Add Expense (add-expense.tsx)
            │   └── ExpenseForm
            │       └── CategoryPicker
            │
            ├── Expenses (expenses.tsx)
            │   └── ExpenseItem (×N)
            │
            └── Analytics (analytics.tsx)
                ├── SummaryCard (×2)
                ├── CategoryPieChart (×2)
                └── MonthlyBarChart
```

## 🗂️ File Dependencies

```
Types (expense.ts)
    ↓
Constants (constants.ts)
    ↓
Utils (date.ts, calculations.ts)
    ↓
Storage (expenseStorage.ts)
    ↓
Context (ExpenseContext.tsx)
    ↓
Components (all .tsx files)
    ↓
Screens (tabs/*.tsx)
```

## 🎨 Style System

```
Category Colors
├── Food: #FF6B6B
├── Transport: #4ECDC4
├── Rent: #45B7D1
├── Shopping: #FFA07A
├── Bills: #98D8C8
└── Others: #C7CEEA

Common Styles
├── Card: white bg, rounded 12, shadow
├── Primary Button: #007AFF
├── Text Primary: #1a1a1a
├── Text Secondary: #666
└── Background: #f8f8f8
```

## 🔐 Data Model

```typescript
Expense {
  id: string              // Unique identifier
  amount: number          // Expense amount
  category: Category      // One of 6 categories
  date: string            // ISO date string
  note?: string           // Optional description
  createdAt: string       // ISO timestamp
}

MonthlySummary {
  month: string           // YYYY-MM
  total: number           // Sum of expenses
  byCategory: {...}       // Per-category totals
  count: number           // Number of expenses
}

YearlySummary {
  year: number            // Year number
  total: number           // Sum of expenses
  byCategory: {...}       // Per-category totals
  count: number           // Number of expenses
}
```

## 🧮 Key Algorithms

### Calculate Monthly Summary
```
1. Filter expenses by month (YYYY-MM)
2. Initialize category map with zeros
3. For each expense:
   - Add amount to category total
   - Add amount to grand total
4. Return summary object
```

### Get Category Totals
```
1. Convert category map to array
2. Calculate percentage for each
3. Filter out zero amounts
4. Sort by amount (descending)
5. Return CategoryTotal[]
```

### Sort by Date
```
1. Use dayjs to compare dates
2. Sort descending (newest first)
3. Return sorted array
```

## 📊 State Management Pattern

```
Context API
├── Provider at root level
├── Consumer hooks in components
├── Single source of truth
├── Automatic re-renders
└── Type-safe operations

Benefits:
✓ No prop drilling
✓ Global state access
✓ Clean component code
✓ Easy to test
✓ TypeScript support
```

## 🔄 Offline-First Strategy

```
Write Pattern:
1. Update UI immediately (optimistic)
2. Save to AsyncStorage
3. Handle errors gracefully
4. Rollback if save fails

Read Pattern:
1. Load from AsyncStorage on mount
2. Show loading state
3. Display cached data
4. Handle corrupted data
5. Fallback to empty array

Benefits:
✓ Instant UI updates
✓ No network dependency
✓ Data persistence
✓ Privacy (local only)
✓ Fast performance
```

## 🎯 Performance Optimizations

```
1. Memoized Calculations
   - useCallback for functions
   - Computed values cached

2. Efficient Filtering
   - Single pass over data
   - Early return on conditions

3. Sorted Data
   - Sort once on load
   - Maintain order on insert

4. Optimistic Updates
   - UI updates immediately
   - No waiting for storage

5. Lazy Loading
   - Components load on demand
   - Charts render only when visible
```

## 🧪 Error Handling

```
Level 1: Input Validation
├── Amount must be > 0
├── Category must be valid
├── Date must be valid
└── Note is optional

Level 2: Storage Errors
├── Try-catch blocks
├── Fallback to empty state
├── User-friendly messages
└── Console logging

Level 3: State Errors
├── Type safety via TypeScript
├── Default values
├── Null checks
└── Corrupted data handling
```

## 📱 Screen Responsibilities

```
Home
├── Display current month summary
├── Show top categories
├── List recent expenses
└── Quick navigation

Add Expense
├── Collect expense data
├── Validate input
├── Submit to context
└── Handle success/failure

Expenses
├── Display all expenses
├── Filter by month
├── Delete expenses
└── Handle empty state

Analytics
├── Visualize data
├── Multiple chart types
├── Year selection
└── Summary statistics
```

## 🚀 Deployment Considerations

```
Build Process:
1. npm run build
2. Generate APK/IPA
3. Submit to stores

Distribution:
├── iOS: App Store
├── Android: Play Store
└── Development: Expo Go

Requirements:
✓ All dependencies bundled
✓ No environment variables needed
✓ Offline capability tested
✓ Performance optimized
```

---

**This architecture ensures**:
- 🔒 Type safety throughout
- ⚡ Fast, responsive UI
- 📴 Full offline functionality
- 🧹 Clean, maintainable code
- 🎨 Consistent design system
- 🐛 Robust error handling
