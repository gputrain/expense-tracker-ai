'use client';

import { ExportHistory as ExportHistoryType } from '@/types/cloudExport';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDistanceToNow, format } from 'date-fns';

interface ExportHistoryProps {
  history: ExportHistoryType[];
  onRetryExport: (historyId: string) => void;
  onShareExport: (historyId: string) => void;
}

export function ExportHistory({ history, onRetryExport, onShareExport }: ExportHistoryProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'processing':
        return 'text-blue-600 bg-blue-100';
      case 'failed':
        return 'text-red-600 bg-red-100';
      case 'scheduled':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getDestinationIcon = (destination: string) => {
    switch (destination) {
      case 'email':
        return '✉️';
      case 'cloud':
        return '☁️';
      case 'download':
        return '📥';
      case 'share':
        return '🔗';
      default:
        return '📄';
    }
  };

  const sortedHistory = [...history].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Export History</h3>
        <div className="text-sm text-gray-500">
          {history.length} total exports
        </div>
      </div>

      {sortedHistory.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-4">📜</div>
            <h3 className="text-lg font-semibold mb-2">No Exports Yet</h3>
            <p className="text-gray-600">
              Your export history will appear here once you start creating reports.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sortedHistory.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="text-2xl">
                      {getDestinationIcon(item.destination)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-1">
                        <h4 className="font-medium truncate">{item.templateName}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                          {item.status}
                        </span>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {item.format}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>
                          {item.destination === 'email' ? 'Sent to' :
                           item.destination === 'cloud' ? 'Saved to' :
                           item.destination === 'share' ? 'Shared via' :
                           'Downloaded as'} 
                          {item.destinationName && (
                            <span className="font-medium ml-1">{item.destinationName}</span>
                          )}
                        </span>
                        
                        <span>•</span>
                        
                        <span>{item.recordCount} records</span>
                        
                        {item.fileSize && (
                          <>
                            <span>•</span>
                            <span>{item.fileSize}</span>
                          </>
                        )}
                      </div>
                      
                      <div className="text-xs text-gray-500 mt-1">
                        {item.status === 'scheduled' 
                          ? `Scheduled for ${format(item.createdAt, 'MMM dd, yyyy HH:mm')}`
                          : `${formatDistanceToNow(item.createdAt, { addSuffix: true })}`
                        }
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    {item.status === 'failed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onRetryExport(item.id)}
                        className="text-xs"
                      >
                        🔄 Retry
                      </Button>
                    )}
                    
                    {item.status === 'completed' && item.destination !== 'share' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onShareExport(item.id)}
                        className="text-xs"
                      >
                        🔗 Share
                      </Button>
                    )}
                    
                    {item.shareUrl && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(item.shareUrl!);
                          alert('Share link copied to clipboard!');
                        }}
                        className="text-xs"
                      >
                        📋 Copy Link
                      </Button>
                    )}

                    {item.status === 'completed' && (
                      <Button
                        size="sm"
                        onClick={() => {
                          console.log('Re-downloading:', item.templateName);
                          alert('📥 Download started!');
                        }}
                        className="text-xs"
                      >
                        📥 Download
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Export Statistics */}
      <Card className="bg-gray-50">
        <CardContent className="p-4">
          <h4 className="font-medium mb-3">Export Statistics</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {history.filter(h => h.status === 'completed').length}
              </div>
              <div className="text-xs text-gray-600">Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-600">
                {history.filter(h => h.status === 'scheduled').length}
              </div>
              <div className="text-xs text-gray-600">Scheduled</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {history.filter(h => h.destination === 'email').length}
              </div>
              <div className="text-xs text-gray-600">Email Sent</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {history.filter(h => h.shareUrl).length}
              </div>
              <div className="text-xs text-gray-600">Shared</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}