'use client';

import { useState, useEffect } from 'react';
import { Expense, ExpenseFormData } from '@/types/expense';
import { storage } from '@/lib/storage';
import { generateId } from '@/lib/utils';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        console.log('Starting to load expenses...');
        
        // Ensure we're on the client side
        if (typeof window === 'undefined') {
          console.log('Server side, skipping localStorage');
          setIsLoading(false);
          return;
        }

        console.log('Client side detected, loading from storage...');
        const savedExpenses = storage.getExpenses();
        console.log('Storage returned:', savedExpenses);
        
        setExpenses(savedExpenses);
        console.log('State updated with expenses');
        
      } catch (error) {
        console.error('Error in loadExpenses:', error);
        setExpenses([]); // Fallback to empty array
      } finally {
        console.log('Setting loading to false...');
        setIsLoading(false);
        console.log('Loading complete - isLoading should now be false');
      }
    };

    loadExpenses();
    
    // Fallback timeout in case something goes wrong
    const fallbackTimer = setTimeout(() => {
      console.log('Fallback timeout triggered - forcing loading to complete');
      setIsLoading(false);
    }, 3000);
    
    return () => clearTimeout(fallbackTimer);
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

  // Debug logging
  console.log('useExpenses render - isLoading:', isLoading, 'expenses count:', expenses.length);

  return {
    expenses,
    isLoading,
    addExpense,
    updateExpense,
    deleteExpense
  };
}