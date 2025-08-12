import { CloudExportTemplate, CloudStorageProvider, ExportHistory, IntegrationApp, AutomationRule } from '@/types/cloudExport';

export const exportTemplates: CloudExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Deduction Report',
    description: 'IRS-compliant expense report with categories and receipts',
    icon: '📋',
    category: 'Tax',
    fields: ['date', 'amount', 'category', 'description', 'business_purpose'],
    format: 'PDF',
    isPremium: true
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'Clean monthly overview with charts and totals',
    icon: '📊',
    category: 'Business',
    fields: ['date', 'amount', 'category'],
    format: 'PDF'
  },
  {
    id: 'detailed-breakdown',
    name: 'Detailed Breakdown',
    description: 'Complete expense data with all fields',
    icon: '📄',
    category: 'Analysis',
    fields: ['date', 'amount', 'category', 'description', 'payment_method', 'tags'],
    format: 'Excel'
  },
  {
    id: 'budget-analysis',
    name: 'Budget vs Actual',
    description: 'Compare spending against budget with variance analysis',
    icon: '🎯',
    category: 'Analysis',
    fields: ['category', 'budgeted', 'actual', 'variance'],
    format: 'PDF',
    isPremium: true
  },
  {
    id: 'expense-trends',
    name: 'Spending Trends',
    description: 'Visual charts showing spending patterns over time',
    icon: '📈',
    category: 'Analysis',
    fields: ['month', 'category', 'amount', 'trend'],
    format: 'PDF'
  },
  {
    id: 'receipt-log',
    name: 'Receipt Log',
    description: 'Simple list format for receipt tracking',
    icon: '🧾',
    category: 'Personal',
    fields: ['date', 'vendor', 'amount', 'receipt_number'],
    format: 'CSV'
  }
];

export const storageProviders: CloudStorageProvider[] = [
  {
    id: 'google-drive',
    name: 'Google Drive',
    icon: '📱',
    color: '#4285f4',
    isConnected: true,
    lastSync: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    storageUsed: '2.3 GB',
    storageLimit: '15 GB'
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    icon: '📦',
    color: '#0061ff',
    isConnected: false
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    icon: '☁️',
    color: '#0078d4',
    isConnected: true,
    lastSync: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    storageUsed: '4.7 GB',
    storageLimit: '5 GB'
  },
  {
    id: 'icloud',
    name: 'iCloud Drive',
    icon: '🍎',
    color: '#007aff',
    isConnected: false
  }
];

export const integrationApps: IntegrationApp[] = [
  {
    id: 'quickbooks',
    name: 'QuickBooks',
    description: 'Sync expenses directly to your accounting software',
    icon: '💼',
    category: 'Accounting',
    isConnected: true,
    supportedFormats: ['CSV', 'QBO'],
    lastSync: new Date(Date.now() - 1000 * 60 * 30) // 30 minutes ago
  },
  {
    id: 'xero',
    name: 'Xero',
    description: 'Cloud accounting made easy',
    icon: '📈',
    category: 'Accounting',
    isConnected: false,
    supportedFormats: ['CSV', 'XML'],
    isPremium: true
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send expense reports to team channels',
    icon: '💬',
    category: 'Productivity',
    isConnected: true,
    supportedFormats: ['PDF', 'CSV']
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Export to your workspace databases',
    icon: '📝',
    category: 'Productivity',
    isConnected: false,
    supportedFormats: ['CSV', 'JSON']
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect to 3000+ apps with automation',
    icon: '⚡',
    category: 'Productivity',
    isConnected: true,
    supportedFormats: ['JSON', 'Webhook'],
    isPremium: true
  },
  {
    id: 'tableau',
    name: 'Tableau',
    description: 'Advanced data visualization and analytics',
    icon: '📊',
    category: 'Analytics',
    isConnected: false,
    supportedFormats: ['CSV', 'JSON'],
    isPremium: true
  }
];

export const mockExportHistory: ExportHistory[] = [
  {
    id: '1',
    templateName: 'Monthly Summary',
    format: 'PDF',
    destination: 'email',
    destinationName: 'john@company.com',
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    fileSize: '2.3 MB',
    recordCount: 45
  },
  {
    id: '2',
    templateName: 'Tax Deduction Report',
    format: 'PDF',
    destination: 'cloud',
    destinationName: 'Google Drive',
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    fileSize: '5.7 MB',
    recordCount: 128
  },
  {
    id: '3',
    templateName: 'Detailed Breakdown',
    format: 'Excel',
    destination: 'share',
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    fileSize: '1.2 MB',
    recordCount: 67,
    shareUrl: 'https://share.expensetracker.com/abc123'
  },
  {
    id: '4',
    templateName: 'Weekly Report',
    format: 'PDF',
    destination: 'email',
    destinationName: 'team@company.com',
    status: 'scheduled',
    createdAt: new Date(Date.now() + 1000 * 60 * 60 * 24), // Tomorrow
    recordCount: 23
  }
];

export const mockAutomationRules: AutomationRule[] = [
  {
    id: '1',
    name: 'Weekly Team Report',
    trigger: {
      type: 'schedule',
      schedule: {
        frequency: 'weekly',
        time: '09:00',
        dayOfWeek: 1 // Monday
      }
    },
    actions: [
      {
        type: 'email',
        template: 'monthly-summary',
        recipients: ['team@company.com', 'manager@company.com']
      }
    ],
    isActive: true,
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
    nextRun: new Date(Date.now() + 1000 * 60 * 60 * 24) // Tomorrow
  },
  {
    id: '2',
    name: 'High Spending Alert',
    trigger: {
      type: 'threshold',
      threshold: {
        field: 'amount',
        operator: 'greater_than',
        value: 1000
      }
    },
    actions: [
      {
        type: 'email',
        recipients: ['alerts@company.com']
      }
    ],
    isActive: true,
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 6) // 6 hours ago
  },
  {
    id: '3',
    name: 'Monthly Backup to Drive',
    trigger: {
      type: 'schedule',
      schedule: {
        frequency: 'monthly',
        time: '02:00',
        dayOfMonth: 1
      }
    },
    actions: [
      {
        type: 'export',
        template: 'detailed-breakdown',
        destination: 'google-drive'
      }
    ],
    isActive: true,
    nextRun: new Date(Date.now() + 1000 * 60 * 60 * 24 * 15) // 15 days from now
  }
];