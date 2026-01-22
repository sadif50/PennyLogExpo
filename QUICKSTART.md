# 🚀 Quick Start Guide - PennyLog

## Getting Started

### 1. Start the Development Server

```bash
npm start
```

This will start the Expo development server. You'll see a QR code in the terminal.

### 2. Run on Your Device

**Option A: iOS (Mac only)**
```bash
npm run ios
```

**Option B: Android**
```bash
npm run android
```

**Option C: Physical Device**
1. Install "Expo Go" app from App Store / Play Store
2. Scan the QR code from the terminal
3. App will load on your device

### 3. First Time Usage

1. **Add Your First Expense**
   - Tap the "Add" tab at the bottom
   - Enter an amount (e.g., 45.50)
   - Select a category (e.g., Food)
   - Pick a date (defaults to today)
   - Optionally add a note
   - Tap "Add Expense"

2. **View Your Expenses**
   - Tap the "Expenses" tab
   - See all your expenses sorted by date
   - Filter by specific months using the top filter
   - Swipe/tap delete to remove an expense

3. **Check Analytics**
   - Tap the "Analytics" tab
   - View pie charts showing category breakdown
   - See bar chart of monthly spending trends
   - Switch between different years if you have historical data

4. **Home Dashboard**
   - Tap the "Home" tab
   - See current month summary
   - View top spending categories
   - Quick access to recent expenses

## 📱 App Features at a Glance

### Home Screen
- **Monthly Total**: See total spending for current month
- **Top Categories**: View your top 3 spending categories
- **Recent Expenses**: Quick view of latest 5 transactions
- **Add Button**: Quick access to add new expense

### Add Expense
- **Amount**: Required field, numbers only
- **Category**: Choose from 6 categories with unique colors
- **Date**: Pick any date (defaults to today)
- **Note**: Optional description of the expense

### Expenses List
- **All Expenses**: Complete history of transactions
- **Filter**: View expenses for specific months
- **Delete**: Remove unwanted entries
- **Sort**: Automatically sorted by date (newest first)

### Analytics
- **Monthly Pie Chart**: Category distribution for current month
- **Yearly Overview**: Total spending and breakdown by year
- **Bar Chart**: Visual trend of spending across 12 months
- **Year Selector**: Switch between different years

## 🎨 Categories & Colors

Each expense category has a unique color for easy identification:

- 🍔 **Food** (Red) - Groceries, dining, snacks
- 🚗 **Transport** (Teal) - Gas, parking, public transit
- 🏠 **Rent** (Blue) - Rent, mortgage, utilities
- 🛍️ **Shopping** (Orange) - Clothes, electronics, gifts
- 💡 **Bills** (Green) - Phone, internet, subscriptions
- 📌 **Others** (Purple) - Everything else

## 💾 Data Storage

**Important**: All data is stored locally on your device using AsyncStorage.

- ✅ No internet required
- ✅ Data persists between app sessions
- ✅ Private - data never leaves your device
- ❌ No cloud backup (data lost if app is deleted)

## 🔧 Development Tips

### Hot Reload
- Save any file and see changes instantly
- No need to restart the app

### Clear Data (for testing)
If you want to reset all expenses:
1. Delete and reinstall the app, OR
2. Clear app data from device settings

### TypeScript Support
Full TypeScript support with type checking:
```bash
# Check for type errors
npx tsc --noEmit
```

### Linting
```bash
npm run lint
```

## 🐛 Troubleshooting

### App won't start
```bash
# Clear cache and restart
npm start --clear
```

### Module not found errors
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### Changes not reflecting
- Shake device and select "Reload"
- Or press `r` in the terminal

### Date picker not showing (iOS)
- Date picker appears at bottom of screen
- Make sure to scroll down if form is long

## 📊 Sample Data Flow

```
User adds expense
    ↓
ExpenseForm validates input
    ↓
ExpenseContext.addExpense()
    ↓
Save to AsyncStorage
    ↓
Update local state (optimistic)
    ↓
UI reflects changes immediately
    ↓
Success alert shown
    ↓
Navigate to Home screen
```

## 🎯 Best Practices

1. **Add expenses regularly** for accurate tracking
2. **Use categories consistently** for better analytics
3. **Add notes** for large purchases to remember context
4. **Check analytics monthly** to identify spending patterns
5. **Review expenses weekly** to catch any errors

## 📈 Understanding Analytics

### Pie Chart
- Shows percentage breakdown by category
- Larger slices = more spending in that category
- Colors match the category colors

### Bar Chart
- Each bar = one month of spending
- Height = total amount spent
- Compare months to see trends

### Summary Cards
- **Total Spent**: Sum of all expenses in period
- **Transaction Count**: Number of individual expenses
- **Category Breakdown**: Detailed view with percentages

## 🚀 You're Ready!

Start tracking your expenses and gain insights into your spending habits!

Need help? Check the main README.md for detailed documentation.

---

Happy tracking! 💰
