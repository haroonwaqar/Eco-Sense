'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchAlerts, Alert } from '@/lib/api';
import { AlertTriangle, Clock, X } from 'lucide-react';
import { TopNavigation } from '@/components/TopNavigation';
import { acknowledgeAlert } from '@/lib/api';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('Lahore');

  useEffect(() => {
    const loadAlerts = async () => {
      try {
        setLoading(true);
        const data = await fetchAlerts(city, 168); // Last 7 days
        setAlerts(data);
      } catch (error) {
        console.error('Error loading alerts:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAlerts();
  }, [city]);

  const handleAcknowledge = async (alertId: number) => {
    try {
      await acknowledgeAlert(alertId);
      setAlerts(alerts.filter(a => a.id !== alertId));
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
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

  return (
    <div className="min-h-screen bg-[#F7FDF9]">
      <TopNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🚨 Alerts & Warnings
          </h1>
          <p className="text-gray-600">Recent environmental alerts and warnings</p>
        </div>

        {/* City Selector */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Filter by City
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A7E6A] focus:border-[#2A7E6A] bg-white"
          >
            <option value="Lahore">Lahore</option>
            <option value="Karachi">Karachi</option>
            <option value="Islamabad">Islamabad</option>
            <option value="London">London</option>
            <option value="New York">New York</option>
            <option value="Tokyo">Tokyo</option>
            <option value="Paris">Paris</option>
            <option value="Delhi">Delhi</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Dubai">Dubai</option>
            <option value="Singapore">Singapore</option>
            <option value="Sydney">Sydney</option>
            <option value="Melbourne">Melbourne</option>
            <option value="Beijing">Beijing</option>
            <option value="Shanghai">Shanghai</option>
            <option value="Los Angeles">Los Angeles</option>
            <option value="Chicago">Chicago</option>
            <option value="Toronto">Toronto</option>
            <option value="Bangalore">Bangalore</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2A7E6A]"></div>
          </div>
        ) : alerts.length === 0 ? (
          <Card className="border-gray-200">
            <CardContent className="pt-6 text-center py-12">
              <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No alerts found for the selected city</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <Card
                key={alert.id}
                className={`border-2 ${getSeverityColor(alert.severity)} transition-all hover:shadow-lg`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-5 h-5" />
                      <span className="font-bold text-sm uppercase">
                        {alert.alertType} Alert - {alert.severity}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
                      {alert.source && (
                        <span className="px-2 py-1 rounded-full bg-white/20 border border-white/40">
                          {alert.source === 'national'
                            ? 'National Alert'
                            : alert.source === 'pmd'
                            ? 'PMD Alert'
                            : alert.source}
                        </span>
                      )}
                      {alert.event && <span className="px-2 py-1 rounded-full bg-white/20 border border-white/40">{alert.event}</span>}
                      {alert.sender && <span className="px-2 py-1 rounded-full bg-white/20 border border-white/40">By {alert.sender}</span>}
                    </div>

                    <p className="mb-3 font-medium">{alert.message}</p>
                    {alert.description && (
                      <p className="mb-3 text-sm opacity-90">
                        {alert.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-sm opacity-90">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {new Date(alert.timestamp).toLocaleString()}
                      </div>
                      <span>
                        Value: {alert.value ?? '—'} | Threshold: {alert.threshold ?? '—'}
                      </span>
                      {alert.startTime && (
                        <span>Starts: {new Date(alert.startTime).toLocaleString()}</span>
                      )}
                      {alert.endTime && (
                        <span>Ends: {new Date(alert.endTime).toLocaleString()}</span>
                      )}
                    </div>
                    </div>
                    {!alert.acknowledged && (
                      <button
                        onClick={() => handleAcknowledge(alert.id)}
                        className="p-2 hover:opacity-70 transition"
                        aria-label="Acknowledge alert"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

