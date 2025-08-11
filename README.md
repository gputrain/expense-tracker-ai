# 💰 Expense Tracker AI

A modern, professional NextJS expense tracking application that helps you manage your personal finances with ease.

## 🌟 Features

### Core Functionality
- **Add Expenses**: Easy-to-use form with validation for adding expenses
- **View & Manage**: Clean, organized list of all expenses with edit/delete capabilities
- **Smart Filtering**: Filter by category, date range, and search by description
- **Dashboard Analytics**: Visual spending summaries and category breakdowns
- **Data Export**: Export your expense data to CSV format
- **Data Persistence**: Uses localStorage to save your data locally

### Categories
- 🍽️ Food
- 🚗 Transportation  
- 🎬 Entertainment
- 🛒 Shopping
- 📝 Bills
- 📦 Other

### Technical Features
- **NextJS 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for modern, responsive design
- **Form validation** with error handling
- **Mobile-responsive** design
- **Professional UI/UX** with loading states and visual feedback

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed on your machine
- npm or yarn package manager

### Installation

1. **Navigate to the project directory**:
   ```bash
   cd expense-tracker-ai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and visit: `http://localhost:3000` (or `http://localhost:3001` if 3000 is in use)

### Production Build

To create a production build:
```bash
npm run build
npm run start
```

## 📱 How to Use

### Adding Expenses
1. Click on **"Add Expense"** in the navigation
2. Fill in the expense details:
   - **Amount**: Enter the expense amount (required, must be > 0)
   - **Description**: Add a description of the expense (required)
   - **Category**: Select from the available categories
   - **Date**: Choose the expense date (defaults to today)
3. Click **"Add Expense"** to save

### Viewing & Managing Expenses
1. Navigate to **"Expenses"** to see all your expenses
2. Use the filter controls to:
   - Search by description
   - Filter by category
   - Filter by date range
3. **Edit** an expense by clicking the "Edit" button
4. **Delete** an expense by clicking the "Delete" button (with confirmation)

### Dashboard Analytics
1. Go to **"Dashboard"** to see:
   - **Total Spending**: All-time total
   - **Monthly Spending**: Current month total
   - **Top Category**: Your highest spending category
   - **Category Breakdown**: Visual breakdown with percentages and progress bars

### Exporting Data
1. From the Dashboard, click **"Export CSV"**
2. Your expense data will be downloaded as a CSV file
3. The file includes: Date, Amount, Category, and Description columns

## 🎨 Design Features

- **Clean, Modern Interface**: Professional design with a cohesive color scheme
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile devices
- **Visual Feedback**: Loading states, hover effects, and clear button states
- **Intuitive Navigation**: Easy-to-use navigation with mobile hamburger menu
- **Category Icons**: Visual icons for each expense category
- **Progress Bars**: Visual representation of spending by category

## 🔧 Technical Architecture

### Project Structure
```
src/
├── app/                 # NextJS app router pages
├── components/          # Reusable React components
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and storage
└── types/              # TypeScript type definitions
```

### Key Components
- **ExpenseForm**: Form component with validation
- **ExpenseList**: List view with filtering and search
- **Dashboard**: Analytics and summary views
- **Navigation**: Responsive navigation component

### Data Storage
- Uses **localStorage** for client-side data persistence
- Data is automatically loaded when the app starts
- All CRUD operations are handled through custom hooks

## 🧪 Testing the Application

### Manual Testing Checklist

1. **Add Expense Form**:
   - [ ] Try adding an expense with valid data
   - [ ] Test form validation (empty fields, invalid amounts)
   - [ ] Verify all categories work
   - [ ] Test date picker functionality

2. **Expense List**:
   - [ ] Verify expenses appear in the list
   - [ ] Test search functionality
   - [ ] Test category filtering
   - [ ] Test date range filtering
   - [ ] Test edit functionality
   - [ ] Test delete functionality (with confirmation)

3. **Dashboard**:
   - [ ] Verify summary cards display correct totals
   - [ ] Check category breakdown visualization
   - [ ] Test CSV export functionality

4. **Navigation & Mobile**:
   - [ ] Test navigation between views
   - [ ] Test mobile responsive design
   - [ ] Test mobile hamburger menu

5. **Data Persistence**:
   - [ ] Add expenses and refresh the page (data should persist)
   - [ ] Test data survives browser restart

## 🎯 Production Ready Features

This application is built with production-quality features:

- **Type Safety**: Full TypeScript implementation
- **Error Handling**: Comprehensive error handling and validation
- **Performance**: Optimized React components and efficient data handling
- **Security**: Input sanitization and safe localStorage usage
- **Accessibility**: Semantic HTML and proper ARIA labels
- **SEO**: Proper meta tags and document structure

## 📈 Future Enhancements

Potential areas for expansion:
- Cloud data synchronization
- Advanced analytics and charts
- Budget tracking and alerts
- Receipt photo uploads
- Multi-currency support
- Data import/export in multiple formats

---

**Enjoy tracking your expenses with this modern, professional application!** 🎉