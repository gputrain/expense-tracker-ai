'use client';

import { useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { Dashboard } from '@/components/Dashboard';
import { ExpenseForm } from '@/components/ExpenseForm';
import { ExpenseList } from '@/components/ExpenseList';
import { useExpenses } from '@/hooks/useExpenses';
import { Expense, ExpenseFormData } from '@/types/expense';
import { format } from 'date-fns';

type View = 'dashboard' | 'expenses' | 'add';

export default function Home() {
  const { expenses, isLoading, addExpense, updateExpense, deleteExpense } = useExpenses();
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handleAddExpense = async (formData: ExpenseFormData) => {
    try {
      await addExpense(formData);
      setActiveView('expenses');
    } catch (error) {
      console.error('Failed to add expense:', error);
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setActiveView('add');
  };

  const handleUpdateExpense = async (formData: ExpenseFormData) => {
    if (!editingExpense) return;
    
    try {
      await updateExpense(editingExpense.id, formData);
      setEditingExpense(null);
      setActiveView('expenses');
    } catch (error) {
      console.error('Failed to update expense:', error);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await deleteExpense(id);
      } catch (error) {
        console.error('Failed to delete expense:', error);
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingExpense(null);
    setActiveView('expenses');
  };

  const addSampleData = () => {
    const sampleExpenses = [
      {
        amount: '25.99',
        description: 'Lunch at Italian restaurant',
        category: 'Food' as const,
        date: '2025-08-10'
      },
      {
        amount: '45.00',
        description: 'Gas for car',
        category: 'Transportation' as const,
        date: '2025-08-09'
      },
      {
        amount: '12.50',
        description: 'Movie tickets',
        category: 'Entertainment' as const,
        date: '2025-08-08'
      },
      {
        amount: '89.99',
        description: 'Groceries',
        category: 'Shopping' as const,
        date: '2025-08-07'
      }
    ];

    sampleExpenses.forEach(expense => {
      addExpense(expense);
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-2xl mb-2">⏳</div>
            <p className="text-muted-foreground">Loading your expenses...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation activeView={activeView} onViewChange={setActiveView} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'dashboard' && (
          <>
            <Dashboard expenses={expenses} />
            {expenses.length === 0 && (
              <div className="text-center mt-8">
                <button
                  onClick={addSampleData}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  Add Sample Data for Testing
                </button>
              </div>
            )}
          </>
        )}

        {activeView === 'expenses' && (
          <ExpenseList
            expenses={expenses}
            onEdit={handleEditExpense}
            onDelete={handleDeleteExpense}
          />
        )}

        {activeView === 'add' && (
          <div className="max-w-2xl mx-auto">
            {editingExpense && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800">
                  Editing expense: <strong>{editingExpense.description}</strong>
                </p>
                <button
                  onClick={handleCancelEdit}
                  className="text-blue-600 hover:text-blue-800 text-sm underline mt-1"
                >
                  Cancel editing
                </button>
              </div>
            )}
            
            <ExpenseForm
              onSubmit={editingExpense ? handleUpdateExpense : handleAddExpense}
              initialData={editingExpense ? {
                amount: editingExpense.amount.toString(),
                description: editingExpense.description,
                category: editingExpense.category,
                date: format(editingExpense.date, 'yyyy-MM-dd')
              } : undefined}
              submitLabel={editingExpense ? 'Update Expense' : 'Add Expense'}
            />
          </div>
        )}
      </main>
    </div>
  );
}