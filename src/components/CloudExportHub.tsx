'use client';

import { useState } from 'react';
import { Expense } from '@/types/expense';
import { CloudExportState } from '@/types/cloudExport';
import { exportTemplates, storageProviders, integrationApps, mockExportHistory, mockAutomationRules } from '@/lib/cloudExportData';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { CloudExportTemplates } from '@/components/CloudExportTemplates';
import { CloudStorageSync } from '@/components/CloudStorageSync';
import { ExportHistory } from '@/components/ExportHistory';
import { IntegrationMarketplace } from '@/components/IntegrationMarketplace';
import { AutomationDashboard } from '@/components/AutomationDashboard';
import { SharingCenter } from '@/components/SharingCenter';

interface CloudExportHubProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export function CloudExportHub({ isOpen, onClose, expenses }: CloudExportHubProps) {
  const [state, setState] = useState<CloudExportState>({
    activeTab: 'export',
    selectedTemplate: null,
    emailConfig: {
      recipients: [],
      subject: 'Expense Report',
      message: '',
      attachmentName: 'expenses.pdf'
    },
    storageProviders: storageProviders,
    exportHistory: mockExportHistory,
    sharedExports: [],
    integrations: integrationApps,
    automationRules: mockAutomationRules,
    isProcessing: false,
    syncStatus: 'idle'
  });

  const tabs = [
    { id: 'export', label: 'Export', icon: '🚀', count: exportTemplates.length },
    { id: 'history', label: 'History', icon: '📜', count: state.exportHistory.length },
    { id: 'integrations', label: 'Apps', icon: '🔗', count: state.integrations.filter(i => i.isConnected).length },
    { id: 'automation', label: 'Automation', icon: '⚡', count: state.automationRules.filter(r => r.isActive).length },
    { id: 'sharing', label: 'Sharing', icon: '🌐', count: state.sharedExports.filter(s => s.isActive).length }
  ];

  const handleTabChange = (tabId: string) => {
    setState(prev => ({ ...prev, activeTab: tabId as any }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cloud Export Hub" size="xl">
      <div className="space-y-6">
        {/* Header with Sync Status */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${
              state.syncStatus === 'syncing' ? 'bg-blue-500 animate-pulse' :
              state.syncStatus === 'error' ? 'bg-red-500' : 'bg-green-500'
            }`} />
            <span className="text-sm text-gray-600">
              {state.syncStatus === 'syncing' ? 'Syncing...' :
               state.syncStatus === 'error' ? 'Sync Error' : 'All Systems Online'}
            </span>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>{expenses.length} expenses</span>
            <span>•</span>
            <span>{state.integrations.filter(i => i.isConnected).length} apps connected</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors flex-1 ${
                state.activeTab === tab.id
                  ? 'bg-white shadow-sm text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-xs ${
                  state.activeTab === tab.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[500px]">
          {state.activeTab === 'export' && (
            <div className="space-y-6">
              <CloudExportTemplates 
                templates={exportTemplates}
                selectedTemplate={state.selectedTemplate}
                onSelectTemplate={(template) => setState(prev => ({ ...prev, selectedTemplate: template }))}
                expenses={expenses}
              />
              
              <CloudStorageSync 
                providers={state.storageProviders}
                onSync={(providerId) => {
                  setState(prev => ({ ...prev, syncStatus: 'syncing' }));
                  setTimeout(() => {
                    setState(prev => ({ 
                      ...prev, 
                      syncStatus: 'idle',
                      storageProviders: prev.storageProviders.map(p => 
                        p.id === providerId ? { ...p, lastSync: new Date() } : p
                      )
                    }));
                  }, 2000);
                }}
              />
            </div>
          )}

          {state.activeTab === 'history' && (
            <ExportHistory 
              history={state.exportHistory}
              onRetryExport={(historyId) => {
                console.log('Retrying export:', historyId);
              }}
              onShareExport={(historyId) => {
                console.log('Sharing export:', historyId);
              }}
            />
          )}

          {state.activeTab === 'integrations' && (
            <IntegrationMarketplace 
              integrations={state.integrations}
              onConnect={(integrationId) => {
                setState(prev => ({
                  ...prev,
                  integrations: prev.integrations.map(i => 
                    i.id === integrationId ? { ...i, isConnected: true, lastSync: new Date() } : i
                  )
                }));
              }}
              onDisconnect={(integrationId) => {
                setState(prev => ({
                  ...prev,
                  integrations: prev.integrations.map(i => 
                    i.id === integrationId ? { ...i, isConnected: false, lastSync: undefined } : i
                  )
                }));
              }}
            />
          )}

          {state.activeTab === 'automation' && (
            <AutomationDashboard 
              rules={state.automationRules}
              onToggleRule={(ruleId) => {
                setState(prev => ({
                  ...prev,
                  automationRules: prev.automationRules.map(r => 
                    r.id === ruleId ? { ...r, isActive: !r.isActive } : r
                  )
                }));
              }}
              onCreateRule={(rule) => {
                setState(prev => ({
                  ...prev,
                  automationRules: [...prev.automationRules, { ...rule, id: Date.now().toString() }]
                }));
              }}
            />
          )}

          {state.activeTab === 'sharing' && (
            <SharingCenter 
              sharedExports={state.sharedExports}
              onCreateShare={(config) => {
                const newShare = {
                  id: Date.now().toString(),
                  name: config.name,
                  url: `https://share.expensetracker.com/${Date.now()}`,
                  qrCode: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="black"/></svg>`,
                  accessType: config.accessType,
                  password: config.password,
                  expiresAt: config.expiresAt,
                  views: 0,
                  maxViews: config.maxViews,
                  createdAt: new Date(),
                  isActive: true
                };
                setState(prev => ({
                  ...prev,
                  sharedExports: [...prev.sharedExports, newShare]
                }));
              }}
              onToggleShare={(shareId) => {
                setState(prev => ({
                  ...prev,
                  sharedExports: prev.sharedExports.map(s => 
                    s.id === shareId ? { ...s, isActive: !s.isActive } : s
                  )
                }));
              }}
            />
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-xs text-gray-500">
            Powered by ExpenseTracker Cloud • Enterprise-grade security
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {state.selectedTemplate && state.activeTab === 'export' && (
              <Button 
                onClick={() => {
                  setState(prev => ({ ...prev, isProcessing: true }));
                  setTimeout(() => {
                    setState(prev => ({ ...prev, isProcessing: false }));
                    onClose();
                  }, 2000);
                }}
                disabled={state.isProcessing}
                className="min-w-[120px]"
              >
                {state.isProcessing ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Processing...
                  </div>
                ) : (
                  `Export with ${state.selectedTemplate.name}`
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}