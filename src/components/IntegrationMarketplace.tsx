'use client';

import { IntegrationApp } from '@/types/cloudExport';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';

interface IntegrationMarketplaceProps {
  integrations: IntegrationApp[];
  onConnect: (integrationId: string) => void;
  onDisconnect: (integrationId: string) => void;
}

export function IntegrationMarketplace({ 
  integrations, 
  onConnect, 
  onDisconnect 
}: IntegrationMarketplaceProps) {
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(integrations.map(i => i.category)))];
  
  const filteredIntegrations = integrations.filter(integration => {
    const categoryMatch = filterCategory === 'All' || integration.category === filterCategory;
    const statusMatch = filterStatus === 'All' || 
      (filterStatus === 'Connected' && integration.isConnected) ||
      (filterStatus === 'Available' && !integration.isConnected);
    return categoryMatch && statusMatch;
  });

  const connectedCount = integrations.filter(i => i.isConnected).length;

  const handleConnect = async (integrationId: string) => {
    const integration = integrations.find(i => i.id === integrationId);
    if (!integration) return;

    // Simulate OAuth flow
    alert(`🔗 Opening ${integration.name} authorization...`);
    
    // Simulate delay
    setTimeout(() => {
      onConnect(integrationId);
      alert(`✅ Successfully connected to ${integration.name}!`);
    }, 1000);
  };

  const handleDisconnect = (integrationId: string) => {
    const integration = integrations.find(i => i.id === integrationId);
    if (!integration) return;

    if (confirm(`Are you sure you want to disconnect ${integration.name}?`)) {
      onDisconnect(integrationId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h3 className="text-lg font-semibold">Integration Marketplace</h3>
          <p className="text-sm text-gray-600">
            {connectedCount} of {integrations.length} apps connected
          </p>
        </div>
        
        <div className="flex space-x-3">
          <Select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-40"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </Select>
          
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-32"
          >
            <option value="All">All</option>
            <option value="Connected">Connected</option>
            <option value="Available">Available</option>
          </Select>
        </div>
      </div>

      {/* Connected Apps Quick View */}
      {connectedCount > 0 && filterStatus !== 'Available' && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-base flex items-center space-x-2">
              <span>🟢</span>
              <span>Connected Apps ({connectedCount})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {integrations.filter(i => i.isConnected).map(integration => (
                <div key={integration.id} className="flex flex-col items-center space-y-2">
                  <div className="text-2xl">{integration.icon}</div>
                  <div className="text-xs font-medium text-center">{integration.name}</div>
                  {integration.lastSync && (
                    <div className="text-xs text-green-600">
                      {formatDistanceToNow(integration.lastSync, { addSuffix: true })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Integration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIntegrations.map((integration) => (
          <Card 
            key={integration.id}
            className={`transition-all hover:shadow-md ${
              integration.isConnected 
                ? 'border-green-300 bg-green-50' 
                : 'hover:border-gray-300'
            }`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="text-3xl">{integration.icon}</div>
                <div className="flex items-center space-x-2">
                  {integration.isPremium && (
                    <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full">
                      PRO
                    </span>
                  )}
                  {integration.isConnected && (
                    <div className="flex items-center space-x-1 text-green-600">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs">Connected</span>
                    </div>
                  )}
                </div>
              </div>
              
              <h4 className="font-semibold text-lg mb-2">{integration.name}</h4>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {integration.description}
              </p>
              
              <div className="space-y-3">
                {/* Supported Formats */}
                <div>
                  <div className="text-xs font-medium text-gray-500 mb-1">Supported Formats</div>
                  <div className="flex flex-wrap gap-1">
                    {integration.supportedFormats.map(format => (
                      <span key={format} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                        {format}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Category */}
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Category</span>
                  <span className="font-medium">{integration.category}</span>
                </div>

                {/* Last Sync (if connected) */}
                {integration.isConnected && integration.lastSync && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Last Sync</span>
                    <span className="text-green-600">
                      {formatDistanceToNow(integration.lastSync, { addSuffix: true })}
                    </span>
                  </div>
                )}

                {/* Action Button */}
                <div className="pt-2">
                  {integration.isConnected ? (
                    <div className="space-y-2">
                      <Button 
                        className="w-full" 
                        size="sm"
                        onClick={() => {
                          console.log('Exporting to:', integration.name);
                          alert(`📤 Exporting data to ${integration.name}...`);
                        }}
                      >
                        Export Now
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full text-red-600 border-red-200 hover:bg-red-50" 
                        size="sm"
                        onClick={() => handleDisconnect(integration.id)}
                      >
                        Disconnect
                      </Button>
                    </div>
                  ) : (
                    <Button 
                      className="w-full" 
                      onClick={() => handleConnect(integration.id)}
                      disabled={integration.isPremium}
                    >
                      {integration.isPremium ? '🔒 Premium Required' : 'Connect'}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredIntegrations.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold mb-2">No Integrations Found</h3>
            <p className="text-gray-600">
              Try adjusting your filters to see more integrations.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Integration Benefits */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <div className="text-3xl">🚀</div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">Why Connect Apps?</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• <strong>Automated workflows:</strong> Set up rules to export data automatically</li>
                <li>• <strong>Real-time sync:</strong> Keep your data updated across all platforms</li>
                <li>• <strong>Time savings:</strong> Eliminate manual data entry and file transfers</li>
                <li>• <strong>Enhanced analytics:</strong> Combine expense data with other business metrics</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}