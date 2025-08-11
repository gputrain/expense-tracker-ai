'use client';

import { useState, useEffect } from 'react';
import { Expense, ExpenseFormData } from '@/types/expense';
import { storage } from '@/lib/storage';
import { generateId } from '@/lib/utils';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadExpenses = () => {
      try {
        console.log('Loading expenses from storage...');
        const savedExpenses = storage.getExpenses();
        console.log('Loaded expenses:', savedExpenses);
        setExpenses(savedExpenses);
      } catch (error) {
        console.error('Error loading expenses:', error);
      } finally {
        setIsLoading(false);
        console.log('Loading complete');
      }
    };

    // Add a small delay to ensure client-side hydration
    const timer = setTimeout(loadExpenses, 100);
    return () => clearTimeout(timer);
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

  return {
    expenses,
    isLoading,
    addExpense,
    updateExpense,
    deleteExpense
  };
}