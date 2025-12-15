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

  const getSeverityStyles = (severity: string, source?: string) => {
    const baseStyles = {
      hazardous: 'bg-[#D9534F] text-white border-[#D9534F] animate-pulse',
      critical: 'bg-orange-500 text-white border-orange-600',
      warning: 'bg-yellow-400 text-yellow-900 border-yellow-500',
      default: 'bg-gray-200 text-gray-800 border-gray-300'
    };
    
    const style = baseStyles[severity as keyof typeof baseStyles] || baseStyles.default;
    
    // National alerts get a special border style
    if (source === 'national') {
      return style + ' border-l-4 border-blue-500';
    }
    
    return style;
  };

  const handleDismiss = (id: number) => {
    setDismissed((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    if (onAcknowledge) {
      onAcknowledge(id);
    }
  };

  return (
    <div className={`sticky top-16 z-40 mb-6 transition-all duration-500 ${mounted ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
      {activeAlerts.map((alert) => (
        <div
          key={alert.id}
          className={`flex items-start gap-3 p-4 rounded-lg border-2 ${getSeverityStyles(alert.severity, alert.source)} shadow-lg`}
        >
          <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            {(alert.source === 'national' || alert.source === 'pmd') && (
              <div className="text-xs font-bold mb-1 opacity-90">
                {alert.source === 'pmd' ? '🇵🇰' : '🌐'} {alert.sender || (alert.source === 'pmd' ? 'Pakistan Meteorological Department' : 'National Weather Service')}
              </div>
            )}
            <div className="font-semibold text-base">
              {alert.source === 'national' && alert.event ? (
                <>
                  🚨 <strong>{alert.event}:</strong> {alert.message}
                </>
              ) : (
                <>🚨 {alert.message}</>
              )}
            </div>
            {alert.source === 'national' && alert.endTime && (
              <div className="text-xs mt-1 opacity-75">
                Valid until: {new Date(alert.endTime).toLocaleString()}
              </div>
            )}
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

