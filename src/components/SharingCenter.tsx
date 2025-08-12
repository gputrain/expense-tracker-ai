'use client';

import { SharedExport } from '@/types/cloudExport';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';

interface SharingCenterProps {
  sharedExports: SharedExport[];
  onCreateShare: (config: {
    name: string;
    accessType: 'public' | 'password' | 'expiring';
    password?: string;
    expiresAt?: Date;
    maxViews?: number;
  }) => void;
  onToggleShare: (shareId: string) => void;
}

export function SharingCenter({ 
  sharedExports, 
  onCreateShare, 
  onToggleShare 
}: SharingCenterProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [shareConfig, setShareConfig] = useState({
    name: '',
    accessType: 'public' as 'public' | 'password' | 'expiring',
    password: '',
    expiryDays: '7',
    maxViews: ''
  });

  const activeShares = sharedExports.filter(s => s.isActive);
  const inactiveShares = sharedExports.filter(s => !s.isActive);

  const handleCreateShare = () => {
    if (!shareConfig.name.trim()) return;

    const config = {
      name: shareConfig.name,
      accessType: shareConfig.accessType,
      password: shareConfig.accessType === 'password' ? shareConfig.password : undefined,
      expiresAt: shareConfig.accessType === 'expiring' 
        ? new Date(Date.now() + parseInt(shareConfig.expiryDays) * 24 * 60 * 60 * 1000)
        : undefined,
      maxViews: shareConfig.maxViews ? parseInt(shareConfig.maxViews) : undefined
    };

    onCreateShare(config);
    setShowCreateForm(false);
    setShareConfig({
      name: '',
      accessType: 'public',
      password: '',
      expiryDays: '7',
      maxViews: ''
    });
  };

  const generateQRCode = (url: string) => {
    // Simple QR code placeholder
    return `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(url)}`;
  };

  const copyToClipboard = (text: string, message: string) => {
    navigator.clipboard.writeText(text);
    alert(message);
  };

  const generateEmbedCode = (url: string) => {
    return `<iframe src="${url}" width="800" height="600" frameborder="0"></iframe>`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Sharing Center</h3>
          <p className="text-sm text-gray-600">
            {activeShares.length} active shared exports
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          🔗 Create Share Link
        </Button>
      </div>

      {/* Create Share Form */}
      {showCreateForm && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-base">Create Shareable Export</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Share Name</label>
                <Input
                  placeholder="e.g., Q4 2024 Expense Report"
                  value={shareConfig.name}
                  onChange={(e) => setShareConfig(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Access Type</label>
                <Select
                  value={shareConfig.accessType}
                  onChange={(e) => setShareConfig(prev => ({ 
                    ...prev, 
                    accessType: e.target.value as any 
                  }))}
                >
                  <option value="public">🌍 Public - Anyone with link</option>
                  <option value="password">🔒 Password Protected</option>
                  <option value="expiring">⏰ Expires After Time</option>
                </Select>
              </div>
              
              {shareConfig.accessType === 'password' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Password</label>
                  <Input
                    type="password"
                    placeholder="Enter access password"
                    value={shareConfig.password}
                    onChange={(e) => setShareConfig(prev => ({ ...prev, password: e.target.value }))}
                  />
                </div>
              )}
              
              {shareConfig.accessType === 'expiring' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Expires In</label>
                  <Select
                    value={shareConfig.expiryDays}
                    onChange={(e) => setShareConfig(prev => ({ ...prev, expiryDays: e.target.value }))}
                  >
                    <option value="1">1 day</option>
                    <option value="7">1 week</option>
                    <option value="30">1 month</option>
                    <option value="90">3 months</option>
                  </Select>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium mb-1">Max Views (Optional)</label>
                <Input
                  type="number"
                  placeholder="Unlimited"
                  value={shareConfig.maxViews}
                  onChange={(e) => setShareConfig(prev => ({ ...prev, maxViews: e.target.value }))}
                />
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Button onClick={handleCreateShare} disabled={!shareConfig.name.trim()}>
                Create Share Link
              </Button>
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Shares */}
      {activeShares.length > 0 && (
        <div>
          <h4 className="font-medium mb-3 flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>Active Shares ({activeShares.length})</span>
          </h4>
          
          <div className="space-y-4">
            {activeShares.map((share) => (
              <Card key={share.id} className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-medium">{share.name}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          share.accessType === 'public' ? 'bg-blue-100 text-blue-700' :
                          share.accessType === 'password' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {share.accessType === 'public' ? '🌍 Public' :
                           share.accessType === 'password' ? '🔒 Password' :
                           '⏰ Expiring'}
                        </span>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center space-x-4">
                          <span>👁️ {share.views} views</span>
                          {share.maxViews && <span>• Max: {share.maxViews}</span>}
                        </div>
                        
                        {share.expiresAt && (
                          <div className="text-orange-600">
                            ⏰ Expires {formatDistanceToNow(share.expiresAt, { addSuffix: true })}
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-500">
                          Created {formatDistanceToNow(share.createdAt, { addSuffix: true })}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onToggleShare(share.id)}
                      >
                        Deactivate
                      </Button>
                    </div>
                  </div>

                  {/* Share Options */}
                  <div className="space-y-3 pt-3 border-t border-green-200">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                      {/* Direct Link */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          🔗 Direct Link
                        </label>
                        <div className="flex space-x-2">
                          <Input
                            value={share.url}
                            readOnly
                            className="text-xs bg-white"
                          />
                          <Button
                            size="sm"
                            onClick={() => copyToClipboard(share.url, '🔗 Link copied!')}
                          >
                            Copy
                          </Button>
                        </div>
                      </div>

                      {/* QR Code */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          📱 QR Code
                        </label>
                        <div className="flex items-center space-x-3">
                          <img 
                            src={generateQRCode(share.url)} 
                            alt="QR Code" 
                            className="w-12 h-12 border rounded"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const qrUrl = generateQRCode(share.url);
                              copyToClipboard(qrUrl, '📱 QR code URL copied!');
                            }}
                          >
                            Download
                          </Button>
                        </div>
                      </div>

                      {/* Embed Code */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          🔧 Embed Code
                        </label>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const embedCode = generateEmbedCode(share.url);
                            copyToClipboard(embedCode, '🔧 Embed code copied!');
                          }}
                          className="w-full"
                        >
                          Copy Embed
                        </Button>
                      </div>
                    </div>

                    {/* Social Sharing */}
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-2">
                        📢 Quick Share
                      </label>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const text = `Check out this expense report: ${share.url}`;
                            copyToClipboard(text, '📧 Email text copied!');
                          }}
                        >
                          📧 Email
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const slackText = `📊 *${share.name}*\n${share.url}`;
                            copyToClipboard(slackText, '💬 Slack message copied!');
                          }}
                        >
                          💬 Slack
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const twitterText = `📊 ${share.name} ${share.url}`;
                            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`);
                          }}
                        >
                          🐦 Twitter
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Inactive Shares */}
      {inactiveShares.length > 0 && (
        <div>
          <h4 className="font-medium mb-3 flex items-center space-x-2">
            <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
            <span>Inactive Shares ({inactiveShares.length})</span>
          </h4>
          
          <div className="space-y-3">
            {inactiveShares.map((share) => (
              <Card key={share.id} className="border-gray-200 bg-gray-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <h4 className="font-medium text-gray-700">{share.name}</h4>
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                          Inactive
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {share.views} views • Created {formatDistanceToNow(share.createdAt, { addSuffix: true })}
                      </div>
                    </div>
                    
                    <Button
                      size="sm"
                      onClick={() => onToggleShare(share.id)}
                    >
                      Reactivate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {sharedExports.length === 0 && !showCreateForm && (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-4">🔗</div>
            <h3 className="text-lg font-semibold mb-2">No Shared Exports</h3>
            <p className="text-gray-600 mb-4">
              Create shareable links to collaborate with your team or share reports with clients.
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              Create Your First Share
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Sharing Benefits */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <div className="text-3xl">🌐</div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">Sharing Made Easy</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• <strong>Multiple formats:</strong> Share as links, QR codes, or embeddable widgets</li>
                <li>• <strong>Access control:</strong> Public links, password protection, or time-limited access</li>
                <li>• <strong>Real-time updates:</strong> Shared reports update automatically with new data</li>
                <li>• <strong>Analytics:</strong> Track who views your reports and when</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}