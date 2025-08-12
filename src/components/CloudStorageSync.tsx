'use client';

import { CloudStorageProvider } from '@/types/cloudExport';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDistanceToNow } from 'date-fns';

interface CloudStorageSyncProps {
  providers: CloudStorageProvider[];
  onSync: (providerId: string) => void;
}

export function CloudStorageSync({ providers, onSync }: CloudStorageSyncProps) {
  const connectedProviders = providers.filter(p => p.isConnected);
  const availableProviders = providers.filter(p => !p.isConnected);

  const handleConnect = (providerId: string) => {
    // Simulate OAuth flow
    console.log('Connecting to:', providerId);
    alert(`🔗 Opening ${providerId} authorization window... (simulated)`);
  };

  const getStoragePercentage = (used: string, limit: string) => {
    if (!used || !limit) return 0;
    const usedNum = parseFloat(used);
    const limitNum = parseFloat(limit);
    return (usedNum / limitNum) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Connected Storage */}
      {connectedProviders.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Connected Storage</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connectedProviders.map((provider) => {
              const storagePercent = getStoragePercentage(provider.storageUsed || '', provider.storageLimit || '');
              
              return (
                <Card key={provider.id} className="border-green-200 bg-green-50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-lg"
                          style={{ backgroundColor: provider.color }}
                        >
                          {provider.icon}
                        </div>
                        <div>
                          <h4 className="font-semibold">{provider.name}</h4>
                          <div className="flex items-center space-x-1 text-xs text-green-600">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span>Connected</span>
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => onSync(provider.id)}
                        className="text-xs"
                      >
                        🔄 Sync
                      </Button>
                    </div>

                    {/* Storage Usage */}
                    {provider.storageUsed && provider.storageLimit && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Storage</span>
                          <span>{provider.storageUsed} / {provider.storageLimit}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              storagePercent > 80 ? 'bg-red-500' :
                              storagePercent > 60 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(storagePercent, 100)}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Last Sync */}
                    {provider.lastSync && (
                      <div className="text-xs text-gray-500">
                        Last sync: {formatDistanceToNow(provider.lastSync, { addSuffix: true })}
                      </div>
                    )}

                    {/* Auto-backup Status */}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-xs">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <span className="text-blue-600">Auto-backup enabled</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {Math.floor(Math.random() * 50) + 10} files
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Available Storage Providers */}
      {availableProviders.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Available Integrations</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {availableProviders.map((provider) => (
              <Card 
                key={provider.id} 
                className="cursor-pointer hover:border-gray-300 transition-colors"
                onClick={() => handleConnect(provider.id)}
              >
                <CardContent className="p-4 text-center">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl mx-auto mb-3"
                    style={{ backgroundColor: provider.color }}
                  >
                    {provider.icon}
                  </div>
                  <h4 className="font-medium text-sm mb-1">{provider.name}</h4>
                  <Button size="sm" className="w-full text-xs">
                    Connect
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Sync Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sync Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-sm">Auto-backup</h4>
                <p className="text-xs text-gray-600">Automatically backup exports to cloud storage</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-sm">Compress files</h4>
                <p className="text-xs text-gray-600">Reduce file size before uploading</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-sm">Version history</h4>
                <p className="text-xs text-gray-600">Keep previous versions of files</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cloud Storage Tips */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">💡</div>
            <div>
              <h4 className="font-medium text-blue-900 mb-1">Pro Tips</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Connected storage automatically backs up all exports</li>
                <li>• Large files are compressed to save space</li>
                <li>• Access your files from any device with cloud sync</li>
                <li>• Share reports directly from your cloud storage</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}