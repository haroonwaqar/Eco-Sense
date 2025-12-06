'use client';

import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';

interface AlertBannerProps {
  alerts: Array<{
    id: number;
    alertType: string;
    severity: 'warning' | 'critical' | 'hazardous';
    message: string;
    timestamp: string;
  }>;
  onAcknowledge?: (id: number) => void;
}

export function AlertBanner({ alerts, onAcknowledge }: AlertBannerProps) {
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());

  if (alerts.length === 0) return null;

  const activeAlerts = alerts.filter(a => !dismissed.has(a.id));

  if (activeAlerts.length === 0) return null;

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'hazardous':
        return 'bg-red-600 text-white border-red-700';
      case 'critical':
        return 'bg-orange-500 text-white border-orange-600';
      case 'warning':
        return 'bg-yellow-400 text-yellow-900 border-yellow-500';
      default:
        return 'bg-gray-200 text-gray-800 border-gray-300';
    }
  };

  const handleDismiss = (id: number) => {
    setDismissed(new Set([...dismissed, id]));
    if (onAcknowledge) {
      onAcknowledge(id);
    }
  };

  return (
    <div className="mb-6 space-y-2">
      {activeAlerts.map((alert) => (
        <div
          key={alert.id}
          className={`flex items-start gap-3 p-4 rounded-lg border ${getSeverityStyles(alert.severity)} shadow-lg`}
        >
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold mb-1">
              {alert.alertType.toUpperCase()} Alert - {alert.severity.toUpperCase()}
            </div>
            <div className="text-sm">{alert.message}</div>
            <div className="text-xs mt-1 opacity-90">
              {new Date(alert.timestamp).toLocaleString()}
            </div>
          </div>
          <button
            onClick={() => handleDismiss(alert.id)}
            className="flex-shrink-0 p-1 hover:opacity-70 transition"
            aria-label="Dismiss alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

