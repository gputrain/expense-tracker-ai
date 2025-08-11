'use client';

import { useState, useEffect } from 'react';
import { Expense, ExpenseFormData } from '@/types/expense';
import { storage } from '@/lib/storage';
import { generateId } from '@/lib/utils';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('useEffect starting...');
    
    const loadData = () => {
      try {
        const savedExpenses = storage.getExpenses();
        console.log('Got expenses from storage:', savedExpenses);
        setExpenses(savedExpenses);
      } catch (error) {
        console.error('Storage error:', error);
        setExpenses([]);
      }
      setIsLoading(false);
      console.log('Loading completed');
    };

    // Load immediately 
    loadData();
  }, []);

  const addExpense = (formData: ExpenseFormData) => {
    const newExpense: Expense = {
      id: generateId(),
      amount: parseFloat(formData.amount),
      description: formData.description,
      category: formData.category,
      date: new Date(formData.date),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    try {
      storage.addExpense(newExpense);
      setExpenses(prev => [...prev, newExpense]);
      return newExpense;
    } catch (error) {
      console.error('Error adding expense:', error);
      throw error;
    }
  };

  const updateExpense = (id: string, formData: ExpenseFormData) => {
    const existingExpense = expenses.find(e => e.id === id);
    if (!existingExpense) return;

    const updatedExpense: Expense = {
      ...existingExpense,
      amount: parseFloat(formData.amount),
      description: formData.description,
      category: formData.category,
      date: new Date(formData.date),
      updatedAt: new Date()
    };

    try {
      storage.updateExpense(updatedExpense);
      setExpenses(prev => prev.map(expense => 
        expense.id === id ? updatedExpense : expense
      ));
      return updatedExpense;
    } catch (error) {
      console.error('Error updating expense:', error);
      throw error;
    }
  };

  const deleteExpense = (id: string) => {
    try {
      storage.deleteExpense(id);
      setExpenses(prev => prev.filter(expense => expense.id !== id));
    } catch (error) {
      console.error('Error deleting expense:', error);
      throw error;
    }
  };

  console.log('RENDER: isLoading =', isLoading, 'expenses =', expenses.length);

  return {
    expenses,
    isLoading,
    addExpense,
    updateExpense,
    deleteExpense
  };
}