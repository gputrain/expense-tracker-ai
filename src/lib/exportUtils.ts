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

    // Category filtering - if categories are selected, only include those
    if (filters.categories.length > 0) {
      if (!filters.categories.includes(expense.category)) {
        return false;
      }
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

export async function generatePDF(expenses: Expense[]): Promise<Blob> {
  try {
    // Dynamic import to avoid SSR issues
    const { default: jsPDF } = await import('jspdf');
    await import('jspdf-autotable');
    
    const doc = new jsPDF();
    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    // Add title
    doc.setFontSize(20);
    doc.text('Expense Report', 20, 30);
    
    // Add generation date
    doc.setFontSize(12);
    doc.text(`Generated on ${format(new Date(), 'MMMM dd, yyyy')}`, 20, 45);

    // Add summary
    doc.setFontSize(14);
    doc.text('Summary', 20, 65);
    doc.setFontSize(11);
    doc.text(`Total Records: ${expenses.length}`, 20, 75);
    doc.text(`Total Amount: ${formatCurrency(totalAmount)}`, 20, 85);

    // Prepare table data
    const tableData = expenses.map(expense => [
      format(expense.date, 'MM/dd/yyyy'),
      expense.category,
      expense.description,
      formatCurrency(expense.amount)
    ]);

    // Add table
    (doc as any).autoTable({
      head: [['Date', 'Category', 'Description', 'Amount']],
      body: tableData,
      startY: 100,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [66, 139, 202] },
      columnStyles: {
        3: { halign: 'right' } // Right align amount column
      }
    });

    // Add total row
    const finalY = (doc as any).lastAutoTable.finalY || 100;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`Total: ${formatCurrency(totalAmount)}`, 150, finalY + 20);

    // Convert to blob
    const pdfBlob = doc.output('blob');
    return pdfBlob;
  } catch (error) {
    console.error('PDF generation failed:', error);
    throw new Error('Failed to generate PDF');
  }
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

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportData(expenses: Expense[], format: ExportFormat, filename: string): Promise<void> {
  console.log('Export data called:', { expenseCount: expenses.length, format, filename });
  
  const finalFilename = filename.includes('.') ? filename : `${filename}.${format}`;

  switch (format) {
    case 'csv':
      const csvContent = exportToCSV(expenses);
      console.log('CSV content generated, length:', csvContent.length);
      downloadFile(csvContent, finalFilename, 'text/csv');
      break;
    case 'json':
      const jsonContent = exportToJSON(expenses);
      console.log('JSON content generated, length:', jsonContent.length);
      downloadFile(jsonContent, finalFilename, 'application/json');
      break;
    case 'pdf':
      console.log('Starting PDF generation...');
      const pdfBlob = await generatePDF(expenses);
      console.log('PDF blob generated, size:', pdfBlob.size);
      downloadBlob(pdfBlob, finalFilename);
      break;
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
}