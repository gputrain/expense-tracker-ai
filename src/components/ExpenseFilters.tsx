'use client';

import { ExpenseFilters as ExpenseFiltersType, ExpenseCategory, EXPENSE_CATEGORIES } from '@/types/expense';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

interface ExpenseFiltersProps {
  filters: ExpenseFiltersType;
  onFiltersChange: (filters: ExpenseFiltersType) => void;
}

export function ExpenseFilters({ filters, onFiltersChange }: ExpenseFiltersProps) {
  const handleFilterChange = (field: keyof ExpenseFiltersType, value: string) => {
    onFiltersChange({
      ...filters,
      [field]: value
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      category: 'All',
      dateFrom: '',
      dateTo: '',
      searchTerm: ''
    });
  };

  const hasActiveFilters = filters.category !== 'All' || 
                          filters.dateFrom || 
                          filters.dateTo || 
                          filters.searchTerm;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label htmlFor="search" className="block text-sm font-medium mb-1">
              Search
            </label>
            <Input
              id="search"
              type="text"
              placeholder="Search expenses..."
              value={filters.searchTerm}
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="category-filter" className="block text-sm font-medium mb-1">
              Category
            </label>
            <Select
              id="category-filter"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="All">All Categories</option>
              {EXPENSE_CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="date-from" className="block text-sm font-medium mb-1">
              From Date
            </label>
            <Input
              id="date-from"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label htmlFor="date-to" className="block text-sm font-medium mb-1">
                To Date
              </label>
              <Input
                id="date-to"
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              />
            </div>
            {hasActiveFilters && (
              <div className="flex items-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="h-10"
                >
                  Clear
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}