import { ExpenseCategory, Expense } from './expense';

export interface CloudExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'Business' | 'Personal' | 'Tax' | 'Analysis';
  fields: string[];
  format: 'PDF' | 'Excel' | 'CSV' | 'JSON';
  isPremium?: boolean;
}

export interface CloudStorageProvider {
  id: string;
  name: string;
  icon: string;
  color: string;
  isConnected: boolean;
  lastSync?: Date;
  storageUsed?: string;
  storageLimit?: string;
}

export interface EmailExportConfig {
  recipients: string[];
  subject: string;
  message: string;
  attachmentName: string;
  schedule?: {
    frequency: 'once' | 'daily' | 'weekly' | 'monthly';
    dayOfWeek?: number;
    dayOfMonth?: number;
    time: string;
  };
}

export interface ExportHistory {
  id: string;
  templateName: string;
  format: string;
  destination: 'download' | 'email' | 'cloud' | 'share';
  destinationName?: string;
  status: 'completed' | 'processing' | 'failed' | 'scheduled';
  createdAt: Date;
  fileSize?: string;
  recordCount: number;
  shareUrl?: string;
}

export interface SharedExport {
  id: string;
  name: string;
  url: string;
  qrCode: string;
  accessType: 'public' | 'password' | 'expiring';
  password?: string;
  expiresAt?: Date;
  views: number;
  maxViews?: number;
  createdAt: Date;
  isActive: boolean;
}

export interface IntegrationApp {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'Accounting' | 'CRM' | 'Productivity' | 'Analytics' | 'Cloud Storage';
  isConnected: boolean;
  isPremium?: boolean;
  supportedFormats: string[];
  lastSync?: Date;
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: {
    type: 'schedule' | 'data_change' | 'threshold';
    schedule?: {
      frequency: 'daily' | 'weekly' | 'monthly';
      time: string;
      dayOfWeek?: number;
      dayOfMonth?: number;
    };
    threshold?: {
      field: 'amount' | 'count';
      operator: 'greater_than' | 'less_than' | 'equals';
      value: number;
    };
  };
  actions: {
    type: 'export' | 'email' | 'webhook';
    template?: string;
    destination?: string;
    recipients?: string[];
  }[];
  isActive: boolean;
  lastRun?: Date;
  nextRun?: Date;
}

export interface CloudExportState {
  activeTab: 'export' | 'history' | 'integrations' | 'automation' | 'sharing';
  selectedTemplate: CloudExportTemplate | null;
  emailConfig: EmailExportConfig;
  storageProviders: CloudStorageProvider[];
  exportHistory: ExportHistory[];
  sharedExports: SharedExport[];
  integrations: IntegrationApp[];
  automationRules: AutomationRule[];
  isProcessing: boolean;
  syncStatus: 'idle' | 'syncing' | 'error';
}