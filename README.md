# 💰 PennyLog

A personal expense tracking mobile app built with React Native + Expo. Track your daily expenses, analyze spending patterns, and manage your finances - fully offline!

## ✨ Features

- ✅ **Add Expenses** - Log expenses with amount, category, date, and notes
- 📊 **Analytics Dashboard** - View monthly and yearly spending charts
- 🗂️ **Category Tracking** - Organize expenses by Food, Transport, Rent, Shopping, Bills, and Others
- 📱 **Offline First** - All data stored locally using AsyncStorage
- 🎨 **Beautiful UI** - Modern, intuitive interface with category-specific colors
- 📈 **Visual Charts** - Pie charts and bar charts for spending analysis
- 🔍 **Filter & Search** - Filter expenses by month and year

## 🛠️ Tech Stack

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **Expo Router** - File-based navigation
- **Context API** - State management
- **AsyncStorage** - Offline data persistence
- **react-native-chart-kit** - Data visualization
- **dayjs** - Date manipulation

## 📦 Installation

```bash
# Install dependencies
npm install

# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## 📂 Project Structure

```
app/
├── _layout.tsx              # Root layout with ExpenseProvider
├── (tabs)/
│   ├── _layout.tsx          # Tab navigation
│   ├── index.tsx            # Home screen (current month summary)
│   ├── add-expense.tsx      # Add expense form
│   ├── expenses.tsx         # All expenses with filters
│   └── analytics.tsx        # Charts and analytics

src/
├── components/
│   ├── ExpenseForm.tsx      # Form for adding expenses
│   ├── ExpenseItem.tsx      # Individual expense card
│   ├── CategoryPicker.tsx   # Category selector
│   ├── SummaryCard.tsx      # Summary display card
│   └── charts/
│       ├── CategoryPieChart.tsx  # Pie chart component
│       └── MonthlyBarChart.tsx   # Bar chart component
├── context/
│   └── ExpenseContext.tsx   # Global expense state
├── storage/
│   └── expenseStorage.ts    # AsyncStorage operations
├── utils/
│   ├── date.ts              # Date formatting utilities
│   ├── calculations.ts      # Business logic & calculations
│   └── constants.ts         # Categories, colors, icons
└── types/
    └── expense.ts           # TypeScript type definitions
```

## 🎯 Key Concepts

### Offline-First Architecture

- All data persists in AsyncStorage
- No network required
- Instant UI updates with optimistic rendering
- Safe error handling for corrupted storage

### State Management

- Context API provides global expense state
- Automatic sorting by date
- Real-time calculation of summaries
- Efficient data filtering

### Type Safety

- Full TypeScript coverage
- Strict type definitions for expenses
- Category enums prevent typos
- Interface-driven development

## 🎨 Categories

Each category has a unique color and icon:

- 🍔 **Food** - #FF6B6B
- 🚗 **Transport** - #4ECDC4
- 🏠 **Rent** - #45B7D1
- 🛍️ **Shopping** - #FFA07A
- 💡 **Bills** - #98D8C8
- 📌 **Others** - #C7CEEA

## 📱 Screens

### Home

- Current month spending summary
- Top 3 categories breakdown
- Recent 5 expenses
- Quick access to add expense

### Add Expense

- Amount input (required)
- Category selector (horizontal scroll)
- Date picker (defaults to today)
- Optional note field

### Expenses

- All expenses sorted by date
- Month filter (All, or specific months)
- Delete functionality with confirmation
- Empty state for new users

### Analytics

- Current month pie chart
- Yearly spending overview
- Year selector for multiple years
- Monthly bar chart showing trends
- Category-wise breakdown with percentages

## 🔧 Utilities

### Date Utils

- Format dates for display
- Get month/year keys
- Filter expenses by time period
- Sort by date

### Calculations

- Monthly summaries
- Yearly summaries
- Category totals with percentages
- Currency formatting
- Unique month/year extraction

## 🚀 Usage

1. **Add an Expense**
   - Tap "Add" tab
   - Enter amount
   - Select category
   - Choose date (optional)
   - Add note (optional)
   - Tap "Add Expense"

2. **View Expenses**
   - Tap "Expenses" tab
   - Filter by month or view all
   - Swipe to delete (with confirmation)

3. **Analyze Spending**
   - Tap "Analytics" tab
   - View current month pie chart
   - Switch years for historical data
   - Check monthly bar chart for trends

## 🔐 Data Privacy

- **100% Offline** - No data leaves your device
- **No Authentication** - Single user design
- **No Backend** - All processing on device
- **Local Storage** - AsyncStorage encryption available

## 🧪 Production Ready

- ✅ Type-safe codebase
- ✅ Error handling
- ✅ Empty state handling
- ✅ Loading states
- ✅ Optimistic UI updates
- ✅ Input validation
- ✅ Confirmation dialogs
- ✅ Consistent styling
- ✅ No magic numbers
- ✅ Reusable components

## 📝 License

MIT

---

Built with ❤️ using React Native + Expo
