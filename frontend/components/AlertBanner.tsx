'use client';

import { AlertTriangle, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Alert } from '@/lib/api';

interface AlertBannerProps {
  alerts: Alert[];
  onAcknowledge?: (id: number) => void;
}

export function AlertBanner({ alerts, onAcknowledge }: AlertBannerProps) {
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (alerts.length === 0) return null;

  const activeAlerts = alerts.filter(a => !dismissed.has(a.id) && !a.acknowledged);

  if (activeAlerts.length === 0) return null;

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'hazardous':
        return 'bg-[#D9534F] text-white border-[#D9534F] animate-pulse';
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
    <div className={`sticky top-16 z-40 mb-6 transition-all duration-500 ${mounted ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
      {activeAlerts.map((alert) => (
        <div
          key={alert.id}
          className={`flex items-center gap-3 p-4 rounded-lg border-2 ${getSeverityStyles(alert.severity)} shadow-lg`}
        >
          <AlertTriangle className="w-6 h-6 flex-shrink-0" />
          <div className="flex-1 font-semibold text-base">
            🚨 {alert.message}
          </div>
          <button
            onClick={() => handleDismiss(alert.id)}
            className="flex-shrink-0 p-1 hover:opacity-70 transition"
            aria-label="Dismiss alert"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>
  );
}

