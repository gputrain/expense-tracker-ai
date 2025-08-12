'use client';

import { CloudExportTemplate } from '@/types/cloudExport';
import { Expense } from '@/types/expense';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useState } from 'react';

interface CloudExportTemplatesProps {
  templates: CloudExportTemplate[];
  selectedTemplate: CloudExportTemplate | null;
  onSelectTemplate: (template: CloudExportTemplate) => void;
  expenses: Expense[];
}

export function CloudExportTemplates({ 
  templates, 
  selectedTemplate, 
  onSelectTemplate,
  expenses 
}: CloudExportTemplatesProps) {
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [emailConfig, setEmailConfig] = useState({
    recipients: '',
    subject: 'Your Expense Report',
    scheduleType: 'now'
  });

  const categories = ['All', ...Array.from(new Set(templates.map(t => t.category)))];
  
  const filteredTemplates = templates.filter(t => 
    filterCategory === 'All' || t.category === filterCategory
  );

  const handleEmailExport = () => {
    if (!selectedTemplate) return;
    
    console.log('Email export with config:', {
      template: selectedTemplate,
      recipients: emailConfig.recipients.split(',').map(r => r.trim()),
      subject: emailConfig.subject,
      scheduleType: emailConfig.scheduleType,
      expenseCount: expenses.length
    });

    // Simulate email sending
    alert(`✉️ Email scheduled! Report will be sent to ${emailConfig.recipients.split(',').length} recipient(s)`);
  };

  return (
    <div className="space-y-6">
      {/* Template Selection */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Export Templates</h3>
          <Select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-40"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map((template) => (
            <Card 
              key={template.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedTemplate?.id === template.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'hover:border-gray-300'
              }`}
              onClick={() => onSelectTemplate(template)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="text-2xl">{template.icon}</div>
                  <div className="flex items-center space-x-1">
                    {template.isPremium && (
                      <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full">
                        PRO
                      </span>
                    )}
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      template.format === 'PDF' ? 'bg-red-100 text-red-700' :
                      template.format === 'Excel' ? 'bg-green-100 text-green-700' :
                      template.format === 'CSV' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {template.format}
                    </span>
                  </div>
                </div>
                
                <h4 className="font-semibold mb-1">{template.name}</h4>
                <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="bg-gray-100 px-2 py-1 rounded">{template.category}</span>
                  <span>{template.fields.length} fields</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Selected Template Configuration */}
      {selectedTemplate && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <span className="text-2xl">{selectedTemplate.icon}</span>
              <div>
                <h3>{selectedTemplate.name}</h3>
                <p className="text-sm font-normal text-gray-600 mt-1">
                  {selectedTemplate.description}
                </p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Template Details */}
              <div>
                <h4 className="font-medium mb-3">Template Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Format:</span>
                    <span className="font-medium">{selectedTemplate.format}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category:</span>
                    <span className="font-medium">{selectedTemplate.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fields:</span>
                    <span className="font-medium">{selectedTemplate.fields.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Records:</span>
                    <span className="font-medium">{expenses.length} expenses</span>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h5 className="text-sm font-medium mb-2">Included Fields</h5>
                  <div className="flex flex-wrap gap-1">
                    {selectedTemplate.fields.map(field => (
                      <span key={field} className="bg-white px-2 py-1 rounded text-xs border">
                        {field.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h4 className="font-medium mb-3">Quick Actions</h4>
                <div className="space-y-3">
                  {/* Download */}
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => {
                      console.log('Downloading:', selectedTemplate.name);
                      alert('📥 Download started! File will be ready in a few seconds.');
                    }}
                  >
                    <span className="mr-2">📥</span>
                    Download Now
                  </Button>

                  {/* Email */}
                  <div className="border rounded-lg p-3 space-y-2">
                    <div className="flex items-center space-x-2">
                      <span>✉️</span>
                      <span className="font-medium">Send via Email</span>
                    </div>
                    <Input
                      placeholder="Enter email addresses (comma-separated)"
                      value={emailConfig.recipients}
                      onChange={(e) => setEmailConfig(prev => ({...prev, recipients: e.target.value}))}
                      className="text-sm"
                    />
                    <Input
                      placeholder="Email subject"
                      value={emailConfig.subject}
                      onChange={(e) => setEmailConfig(prev => ({...prev, subject: e.target.value}))}
                      className="text-sm"
                    />
                    <Select
                      value={emailConfig.scheduleType}
                      onChange={(e) => setEmailConfig(prev => ({...prev, scheduleType: e.target.value}))}
                      className="text-sm"
                    >
                      <option value="now">Send Now</option>
                      <option value="daily">Daily at 9 AM</option>
                      <option value="weekly">Weekly (Mondays)</option>
                      <option value="monthly">Monthly (1st of month)</option>
                    </Select>
                    <Button 
                      className="w-full" 
                      size="sm"
                      onClick={handleEmailExport}
                      disabled={!emailConfig.recipients}
                    >
                      {emailConfig.scheduleType === 'now' ? 'Send Email' : 'Schedule Email'}
                    </Button>
                  </div>

                  {/* Save to Cloud */}
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => {
                      console.log('Saving to cloud:', selectedTemplate.name);
                      alert('☁️ Saved to Google Drive! Check your /ExpenseTracker folder.');
                    }}
                  >
                    <span className="mr-2">☁️</span>
                    Save to Cloud
                  </Button>

                  {/* Share */}
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => {
                      const shareUrl = `https://share.expensetracker.com/${Date.now()}`;
                      navigator.clipboard.writeText(shareUrl);
                      alert('🔗 Share link copied to clipboard!');
                    }}
                  >
                    <span className="mr-2">🔗</span>
                    Create Share Link
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}