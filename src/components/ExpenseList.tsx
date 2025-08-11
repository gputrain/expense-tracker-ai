'use client';

import { useState } from 'react';
import { Expense, ExpenseFilters as ExpenseFiltersType, CATEGORY_ICONS } from '@/types/expense';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ExpenseFilters } from '@/components/ExpenseFilters';
import { isWithinInterval, parseISO } from 'date-fns';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export function ExpenseList({ expenses, onEdit, onDelete }: ExpenseListProps) {
  const [filters, setFilters] = useState<ExpenseFiltersType>({
    category: 'All',
    dateFrom: '',
    dateTo: '',
    searchTerm: ''
  });

  const filteredExpenses = expenses.filter(expense => {
    if (filters.category !== 'All' && expense.category !== filters.category) {
      return false;
    }

    if (filters.searchTerm && 
        !expense.description.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
      return false;
    }

    if (filters.dateFrom || filters.dateTo) {
      const expenseDate = expense.date;
      const fromDate = filters.dateFrom ? parseISO(filters.dateFrom) : null;
      const toDate = filters.dateTo ? parseISO(filters.dateTo) : null;

      if (fromDate && toDate) {
        if (!isWithinInterval(expenseDate, { start: fromDate, end: toDate })) {
          return false;
        }
      } else if (fromDate) {
        if (expenseDate < fromDate) {
          return false;
        }
      } else if (toDate) {
        if (expenseDate > toDate) {
          return false;
        }
      }
    }

    return true;
  });

  const sortedExpenses = filteredExpenses.sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-6">
      <ExpenseFilters filters={filters} onFiltersChange={setFilters} />

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">
            Expenses ({sortedExpenses.length})
          </h2>
          {sortedExpenses.length > 0 && (
            <div className="text-sm text-muted-foreground">
              Total: {formatCurrency(sortedExpenses.reduce((sum, e) => sum + e.amount, 0))}
            </div>
          )}
        </div>

        {sortedExpenses.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">
                {expenses.length === 0 
                  ? "No expenses yet. Add your first expense to get started!"
                  : "No expenses match your current filters."
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {sortedExpenses.map((expense) => (
              <Card key={expense.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="text-2xl">
                        {CATEGORY_ICONS[expense.category]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium truncate">
                            {expense.description}
                          </h3>
                          <div className="text-xl font-bold text-primary ml-4">
                            {formatCurrency(expense.amount)}
                          </div>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span className="bg-secondary px-2 py-1 rounded text-xs">
                            {expense.category}
                          </span>
                          <span>{formatDate(expense.date)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(expense)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => onDelete(expense.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}