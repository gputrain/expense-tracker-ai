import { Expense } from '@/types/expense';
import { ExportFilters, ExportFormat, ExportPreviewData } from '@/types/export';
import { format, isWithinInterval, parseISO } from 'date-fns';
import { formatCurrency, formatDate } from '@/lib/utils';

export function filterExpenses(expenses: Expense[], filters: ExportFilters): Expense[] {
  return expenses.filter(expense => {
    // Date filtering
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

    // Category filtering
    if (filters.categories.length > 0) {
      return filters.categories.includes(expense.category);
    }

    return true;
  });
}

export function generatePreviewData(expenses: Expense[], filters: ExportFilters): ExportPreviewData {
  const filteredExpenses = filterExpenses(expenses, filters);
  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  const dateRange = filters.dateFrom && filters.dateTo 
    ? `${format(parseISO(filters.dateFrom), 'MMM dd, yyyy')} - ${format(parseISO(filters.dateTo), 'MMM dd, yyyy')}`
    : filters.dateFrom 
      ? `From ${format(parseISO(filters.dateFrom), 'MMM dd, yyyy')}`
      : filters.dateTo
        ? `Until ${format(parseISO(filters.dateTo), 'MMM dd, yyyy')}`
        : 'All dates';

  const categories = filters.categories.length > 0 
    ? filters.categories.join(', ')
    : 'All categories';

  return {
    expenses: filteredExpenses,
    summary: {
      totalRecords: filteredExpenses.length,
      totalAmount,
      dateRange,
      categories
    }
  };
}

export function exportToCSV(expenses: Expense[]): string {
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map(expense => [
    format(expense.date, 'yyyy-MM-dd'),
    expense.category,
    expense.amount.toString(),
    `"${expense.description.replace(/"/g, '""')}"`
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

export function exportToJSON(expenses: Expense[]): string {
  const data = {
    exportedAt: new Date().toISOString(),
    totalRecords: expenses.length,
    totalAmount: expenses.reduce((sum, expense) => sum + expense.amount, 0),
    expenses: expenses.map(expense => ({
      id: expense.id,
      date: format(expense.date, 'yyyy-MM-dd'),
      category: expense.category,
      amount: expense.amount,
      description: expense.description,
      createdAt: expense.createdAt.toISOString(),
      updatedAt: expense.updatedAt.toISOString()
    }))
  };

  return JSON.stringify(data, null, 2);
}

export function generatePDFContent(expenses: Expense[]): string {
  // For this implementation, we'll generate an HTML string that can be converted to PDF
  // In a real app, you'd use a library like jsPDF or Puppeteer
  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Expense Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .header { text-align: center; margin-bottom: 30px; }
    .summary { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f2f2f2; }
    .amount { text-align: right; }
    .total { font-weight: bold; background-color: #e8f5e8; }
  </style>
</head>
<body>
  <div class="header">
    <h1>💰 Expense Report</h1>
    <p>Generated on ${format(new Date(), 'MMMM dd, yyyy')}</p>
  </div>
  
  <div class="summary">
    <h3>Summary</h3>
    <p><strong>Total Records:</strong> ${expenses.length}</p>
    <p><strong>Total Amount:</strong> ${formatCurrency(totalAmount)}</p>
  </div>

  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Description</th>
        <th>Amount</th>
      </tr>
    </thead>
    <tbody>
      ${expenses.map(expense => `
        <tr>
          <td>${formatDate(expense.date)}</td>
          <td>${expense.category}</td>
          <td>${expense.description}</td>
          <td class="amount">${formatCurrency(expense.amount)}</td>
        </tr>
      `).join('')}
      <tr class="total">
        <td colspan="3"><strong>Total</strong></td>
        <td class="amount"><strong>${formatCurrency(totalAmount)}</strong></td>
      </tr>
    </tbody>
  </table>
</body>
</html>`;

  return html;
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportData(expenses: Expense[], format: ExportFormat, filename: string): void {
  let content: string;
  let mimeType: string;
  let fileExtension: string;

  switch (format) {
    case 'csv':
      content = exportToCSV(expenses);
      mimeType = 'text/csv';
      fileExtension = '.csv';
      break;
    case 'json':
      content = exportToJSON(expenses);
      mimeType = 'application/json';
      fileExtension = '.json';
      break;
    case 'pdf':
      content = generatePDFContent(expenses);
      mimeType = 'text/html';
      fileExtension = '.html'; // For this demo, we'll download as HTML
      break;
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }

  const finalFilename = filename.includes('.') ? filename : `${filename}${fileExtension}`;
  downloadFile(content, finalFilename, mimeType);
}