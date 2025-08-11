'use client';

import { useState, useEffect, useMemo } from 'react';
import { Expense, EXPENSE_CATEGORIES, CATEGORY_ICONS } from '@/types/expense';
import { ExportFormat, ExportFilters, ExportOptions } from '@/types/export';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { generatePreviewData, exportData } from '@/lib/exportUtils';
import { formatCurrency, formatDate } from '@/lib/utils';
import { format } from 'date-fns';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export function ExportModal({ isOpen, onClose, expenses }: ExportModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [options, setOptions] = useState<ExportOptions>({
    format: 'csv',
    filename: `expenses-${format(new Date(), 'yyyy-MM-dd')}`,
    filters: {
      dateFrom: '',
      dateTo: '',
      categories: []
    }
  });

  const previewData = useMemo(() => {
    if (!isOpen || expenses.length === 0) return null;
    const data = generatePreviewData(expenses, options.filters);
    console.log('Preview data generated:', data);
    return data;
  }, [expenses, options.filters, isOpen]);

  const handleFilterChange = (field: keyof ExportFilters, value: any) => {
    setOptions(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [field]: value
      }
    }));
  };

  const handleCategoryToggle = (category: string) => {
    const currentCategories = options.filters.categories;
    const isSelected = currentCategories.includes(category as any);
    
    if (isSelected) {
      handleFilterChange('categories', currentCategories.filter(c => c !== category));
    } else {
      handleFilterChange('categories', [...currentCategories, category]);
    }
  };

  const handleSelectAllCategories = () => {
    const allSelected = options.filters.categories.length === EXPENSE_CATEGORIES.length;
    handleFilterChange('categories', allSelected ? [] : [...EXPENSE_CATEGORIES]);
  };

  const handleExport = async () => {
    if (!previewData || previewData.expenses.length === 0) {
      console.log('Export cancelled - no preview data or expenses');
      return;
    }

    console.log('Starting export:', { 
      format: options.format, 
      filename: options.filename,
      expenseCount: previewData.expenses.length
    });

    setIsLoading(true);
    try {
      await exportData(previewData.expenses, options.format, options.filename);
      console.log('Export completed successfully');
      onClose();
    } catch (error) {
      console.error('Export failed:', error);
      alert(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatLabels: Record<ExportFormat, string> = {
    csv: 'CSV (Comma Separated Values)',
    json: 'JSON (JavaScript Object Notation)',
    pdf: 'PDF (Portable Document Format)'
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Advanced Data Export" size="xl">
      <div className="space-y-6">
        {/* Export Format Selection */}
        <div>
          <label className="block text-sm font-medium mb-3">Export Format</label>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(formatLabels) as ExportFormat[]).map(format => (
              <Card 
                key={format}
                className={`cursor-pointer transition-colors ${
                  options.format === format 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'hover:border-gray-300'
                }`}
                onClick={() => setOptions(prev => ({ ...prev, format }))}
              >
                <CardContent className="p-3 text-center">
                  <div className="text-lg mb-1">
                    {format === 'csv' && '📊'}
                    {format === 'json' && '📄'}
                    {format === 'pdf' && '📋'}
                  </div>
                  <div className="font-medium text-sm">{format.toUpperCase()}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {formatLabels[format].split('(')[1]?.replace(')', '')}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Filename */}
        <div>
          <label htmlFor="filename" className="block text-sm font-medium mb-1">
            Filename
          </label>
          <Input
            id="filename"
            type="text"
            value={options.filename}
            onChange={(e) => setOptions(prev => ({ ...prev, filename: e.target.value }))}
            placeholder="Enter filename"
          />
          <p className="text-xs text-gray-500 mt-1">
            File extension will be added automatically
          </p>
        </div>

        {/* Date Range Filters */}
        <div>
          <label className="block text-sm font-medium mb-3">Date Range (Optional)</label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="dateFrom" className="block text-xs text-gray-500 mb-1">
                From Date
              </label>
              <Input
                id="dateFrom"
                type="date"
                value={options.filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="dateTo" className="block text-xs text-gray-500 mb-1">
                To Date
              </label>
              <Input
                id="dateTo"
                type="date"
                value={options.filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="block text-sm font-medium">Categories (Optional)</label>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSelectAllCategories}
              className="text-xs"
            >
              {options.filters.categories.length === EXPENSE_CATEGORIES.length 
                ? 'Deselect All' 
                : 'Select All'
              }
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {EXPENSE_CATEGORIES.map(category => (
              <div key={category} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={`category-${category}`}
                  checked={options.filters.categories.includes(category)}
                  onChange={() => handleCategoryToggle(category)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-2 focus:ring-offset-2"
                />
                <label
                  htmlFor={`category-${category}`}
                  className="text-sm font-medium text-gray-700 cursor-pointer flex items-center gap-1"
                >
                  <span>{CATEGORY_ICONS[category]}</span>
                  {category}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Preview Section */}
        {previewData && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Export Preview</span>
                <span className="text-sm font-normal text-gray-500">
                  {previewData.summary.totalRecords} records
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Summary */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Records:</span> {previewData.summary.totalRecords}
                    </div>
                    <div>
                      <span className="font-medium">Total Amount:</span> {formatCurrency(previewData.summary.totalAmount)}
                    </div>
                    <div>
                      <span className="font-medium">Date Range:</span> {previewData.summary.dateRange}
                    </div>
                    <div>
                      <span className="font-medium">Categories:</span> {previewData.summary.categories}
                    </div>
                  </div>
                </div>

                {/* Data Preview Table */}
                {previewData.expenses.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Data Preview (first 5 records)</h4>
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-3 py-2 text-left font-medium">Date</th>
                            <th className="px-3 py-2 text-left font-medium">Category</th>
                            <th className="px-3 py-2 text-right font-medium">Amount</th>
                            <th className="px-3 py-2 text-left font-medium">Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previewData.expenses.slice(0, 5).map((expense, index) => (
                            <tr key={expense.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              <td className="px-3 py-2">{formatDate(expense.date)}</td>
                              <td className="px-3 py-2">
                                <span className="flex items-center gap-1">
                                  <span>{CATEGORY_ICONS[expense.category]}</span>
                                  {expense.category}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-right font-medium">
                                {formatCurrency(expense.amount)}
                              </td>
                              <td className="px-3 py-2 truncate max-w-xs">
                                {expense.description}
                              </td>
                            </tr>
                          ))}
                          {previewData.expenses.length > 5 && (
                            <tr className="bg-gray-100">
                              <td colSpan={4} className="px-3 py-2 text-center text-gray-500">
                                ... and {previewData.expenses.length - 5} more records
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {previewData.expenses.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    <div className="text-2xl mb-2">📭</div>
                    <p>No expenses match your current filters</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              console.log('Export button clicked!');
              handleExport();
            }}
            disabled={isLoading || !previewData || previewData.expenses.length === 0}
            className="min-w-[120px]"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Exporting...
              </div>
            ) : (
              `Export ${options.format.toUpperCase()}`
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}