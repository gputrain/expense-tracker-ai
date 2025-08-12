'use client';

import { AutomationRule } from '@/types/cloudExport';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { formatDistanceToNow, format } from 'date-fns';
import { useState } from 'react';

interface AutomationDashboardProps {
  rules: AutomationRule[];
  onToggleRule: (ruleId: string) => void;
  onCreateRule: (rule: Omit<AutomationRule, 'id'>) => void;
}

export function AutomationDashboard({ 
  rules, 
  onToggleRule, 
  onCreateRule 
}: AutomationDashboardProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    triggerType: 'schedule',
    frequency: 'weekly',
    time: '09:00',
    actionType: 'email',
    recipients: ''
  });

  const activeRules = rules.filter(r => r.isActive);
  const inactiveRules = rules.filter(r => !r.isActive);

  const handleCreateRule = () => {
    if (!newRule.name.trim()) return;

    const rule: Omit<AutomationRule, 'id'> = {
      name: newRule.name,
      trigger: {
        type: newRule.triggerType as any,
        schedule: newRule.triggerType === 'schedule' ? {
          frequency: newRule.frequency as any,
          time: newRule.time,
          ...(newRule.frequency === 'weekly' && { dayOfWeek: 1 }),
          ...(newRule.frequency === 'monthly' && { dayOfMonth: 1 })
        } : undefined
      },
      actions: [{
        type: newRule.actionType as any,
        recipients: newRule.recipients ? newRule.recipients.split(',').map(r => r.trim()) : []
      }],
      isActive: true,
      nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
    };

    onCreateRule(rule);
    setShowCreateForm(false);
    setNewRule({
      name: '',
      triggerType: 'schedule',
      frequency: 'weekly',
      time: '09:00',
      actionType: 'email',
      recipients: ''
    });
  };

  const getTriggerDescription = (rule: AutomationRule) => {
    if (rule.trigger.type === 'schedule' && rule.trigger.schedule) {
      const { frequency, time, dayOfWeek, dayOfMonth } = rule.trigger.schedule;
      let desc = `${frequency} at ${time}`;
      if (frequency === 'weekly' && dayOfWeek) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        desc += ` (${days[dayOfWeek]})`;
      }
      if (frequency === 'monthly' && dayOfMonth) {
        desc += ` (${dayOfMonth}${dayOfMonth === 1 ? 'st' : dayOfMonth === 2 ? 'nd' : dayOfMonth === 3 ? 'rd' : 'th'})`;
      }
      return desc;
    }
    
    if (rule.trigger.type === 'threshold' && rule.trigger.threshold) {
      const { field, operator, value } = rule.trigger.threshold;
      return `When ${field} is ${operator.replace('_', ' ')} ${value}`;
    }
    
    return 'Custom trigger';
  };

  const getActionDescription = (actions: AutomationRule['actions']) => {
    return actions.map(action => {
      switch (action.type) {
        case 'email':
          return `Email ${action.recipients?.length || 0} recipient(s)`;
        case 'export':
          return `Export to ${action.destination || 'default location'}`;
        case 'webhook':
          return 'Trigger webhook';
        default:
          return 'Custom action';
      }
    }).join(', ');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Automation Rules</h3>
          <p className="text-sm text-gray-600">
            {activeRules.length} active rules automating your exports
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          ➕ Create Rule
        </Button>
      </div>

      {/* Create Rule Form */}
      {showCreateForm && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-base">Create Automation Rule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Rule Name</label>
                <Input
                  placeholder="e.g., Weekly Team Report"
                  value={newRule.name}
                  onChange={(e) => setNewRule(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Trigger Type</label>
                <Select
                  value={newRule.triggerType}
                  onChange={(e) => setNewRule(prev => ({ ...prev, triggerType: e.target.value }))}
                >
                  <option value="schedule">Schedule</option>
                  <option value="threshold">Threshold</option>
                </Select>
              </div>
              
              {newRule.triggerType === 'schedule' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">Frequency</label>
                    <Select
                      value={newRule.frequency}
                      onChange={(e) => setNewRule(prev => ({ ...prev, frequency: e.target.value }))}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Time</label>
                    <Input
                      type="time"
                      value={newRule.time}
                      onChange={(e) => setNewRule(prev => ({ ...prev, time: e.target.value }))}
                    />
                  </div>
                </>
              )}
              
              <div>
                <label className="block text-sm font-medium mb-1">Action</label>
                <Select
                  value={newRule.actionType}
                  onChange={(e) => setNewRule(prev => ({ ...prev, actionType: e.target.value }))}
                >
                  <option value="email">Send Email</option>
                  <option value="export">Export to Cloud</option>
                  <option value="webhook">Trigger Webhook</option>
                </Select>
              </div>
              
              {newRule.actionType === 'email' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Recipients</label>
                  <Input
                    placeholder="email1@company.com, email2@company.com"
                    value={newRule.recipients}
                    onChange={(e) => setNewRule(prev => ({ ...prev, recipients: e.target.value }))}
                  />
                </div>
              )}
            </div>
            
            <div className="flex space-x-3">
              <Button onClick={handleCreateRule} disabled={!newRule.name.trim()}>
                Create Rule
              </Button>
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Rules */}
      {activeRules.length > 0 && (
        <div>
          <h4 className="font-medium mb-3 flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>Active Rules ({activeRules.length})</span>
          </h4>
          
          <div className="space-y-3">
            {activeRules.map((rule) => (
              <Card key={rule.id} className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-medium">{rule.name}</h4>
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                          Active
                        </span>
                      </div>
                      
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center space-x-4">
                          <span>🔄 <strong>Trigger:</strong> {getTriggerDescription(rule)}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span>⚡ <strong>Action:</strong> {getActionDescription(rule.actions)}</span>
                        </div>
                        <div className="flex items-center space-x-6 text-xs">
                          {rule.lastRun && (
                            <span>Last run: {formatDistanceToNow(rule.lastRun, { addSuffix: true })}</span>
                          )}
                          {rule.nextRun && (
                            <span>Next run: {format(rule.nextRun, 'MMM dd, HH:mm')}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          console.log('Running rule immediately:', rule.name);
                          alert(`🏃‍♂️ Running "${rule.name}" now...`);
                        }}
                      >
                        Run Now
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onToggleRule(rule.id)}
                      >
                        Pause
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Inactive Rules */}
      {inactiveRules.length > 0 && (
        <div>
          <h4 className="font-medium mb-3 flex items-center space-x-2">
            <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
            <span>Paused Rules ({inactiveRules.length})</span>
          </h4>
          
          <div className="space-y-3">
            {inactiveRules.map((rule) => (
              <Card key={rule.id} className="border-gray-200 bg-gray-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-medium text-gray-700">{rule.name}</h4>
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                          Paused
                        </span>
                      </div>
                      
                      <div className="space-y-1 text-sm text-gray-500">
                        <div>🔄 <strong>Trigger:</strong> {getTriggerDescription(rule)}</div>
                        <div>⚡ <strong>Action:</strong> {getActionDescription(rule.actions)}</div>
                      </div>
                    </div>
                    
                    <Button
                      size="sm"
                      onClick={() => onToggleRule(rule.id)}
                    >
                      Resume
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {rules.length === 0 && !showCreateForm && (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-lg font-semibold mb-2">No Automation Rules</h3>
            <p className="text-gray-600 mb-4">
              Set up automated exports to save time and ensure consistent reporting.
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              Create Your First Rule
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Automation Benefits */}
      <Card className="bg-purple-50 border-purple-200">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <div className="text-3xl">🤖</div>
            <div>
              <h4 className="font-semibold text-purple-900 mb-2">Automation Ideas</h4>
              <ul className="text-sm text-purple-700 space-y-1">
                <li>• <strong>Weekly team reports:</strong> Automatically email expense summaries every Monday</li>
                <li>• <strong>Month-end backups:</strong> Save detailed reports to cloud storage monthly</li>
                <li>• <strong>Spending alerts:</strong> Get notified when expenses exceed thresholds</li>
                <li>• <strong>Tax preparation:</strong> Quarterly exports to your accounting software</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}