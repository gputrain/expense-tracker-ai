import { Expense, ExpenseCategory } from './expense';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportFilters {
  dateFrom: string;
  dateTo: string;
  categories: ExpenseCategory[];
}

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  filters: ExportFilters;
}

export interface ExportPreviewData {
  expenses: Expense[];
  summary: {
    totalRecords: number;
    totalAmount: number;
    dateRange: string;
    categories: string;
  };
}

export interface ExportState {
  isLoading: boolean;
  isModalOpen: boolean;
  options: ExportOptions;
  previewData: ExportPreviewData | null;
  error: string | null;
}