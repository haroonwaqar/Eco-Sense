'use client';

import { useEffect, useState } from 'react';
import { TopNavigation } from '@/components/TopNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, PhoneCall, Shield, MapPin, ArrowRight, Waves, Wind } from 'lucide-react';
import { Alert, fetchAlerts } from '@/lib/api';
import { CitySelector } from '@/components/CitySelector';
import { DEFAULT_CITY } from '@/lib/constants';
import Link from 'next/link';

export default function EmergencyPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState<string>(DEFAULT_CITY);

  useEffect(() => {
    const loadAlerts = async () => {
      try {
        setLoading(true);
        // Fetch recent alerts with national refresh so user sees latest critical info
        const data = await fetchAlerts(city, 24, true);
        setAlerts(data);
      } catch (error) {
        console.error('Error loading emergency alerts:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAlerts();
  }, [city]);

  const criticalAlerts = alerts.filter(
    (a) => !a.acknowledged && (a.severity === 'critical' || a.severity === 'hazardous')
  );

  return (
    <div className="min-h-screen bg-[#F7FDF9]">
      <TopNavigation />

      <div className="container mx-auto px-4 py-8">
        {/* Hero */}
        <div className="mb-8 grid gap-6 md:grid-cols-[2fr,1fr] items-start">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
              🚨 Emergency & Safety Center
            </h1>
            <p className="text-gray-600 text-lg mb-4">
              Get help fast in critical environmental situations. Call emergency services,
              review safety steps, and check active alerts for your city.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="tel:1122"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 text-white font-semibold shadow-md hover:bg-red-700 transition-all"
              >
                <PhoneCall className="w-5 h-5" />
                Call 1122 (Rescue)
              </a>
              <Link
                href="/alerts"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#2A7E6A] font-semibold border-2 border-[#2A7E6A] hover:bg-[#E6F5F0] transition-all"
              >
                <AlertTriangle className="w-5 h-5" />
                View All Alerts
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* City Selector & Quick Info */}
          <Card className="border-gray-200 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <MapPin className="w-5 h-5 text-[#2A7E6A]" />
                Your Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <CitySelector value={city} onChange={setCity} />
              <p className="text-xs text-gray-500">
                In a life‑threatening emergency, always call local emergency services first.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Critical Alerts */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              Critical Alerts Near You
            </h2>
            <span className="text-sm text-gray-500">
              Last 24 hours · {loading ? 'Checking…' : `${criticalAlerts.length} active`}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2A7E6A]" />
            </div>
          ) : criticalAlerts.length === 0 ? (
            <Card className="border-gray-200">
              <CardContent className="py-8 text-center text-gray-600">
                No critical or hazardous alerts right now for {city}. Stay prepared and
                review the safety guidance below.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {criticalAlerts.slice(0, 4).map((alert) => (
                <Card
                  key={alert.id}
                  className={`border-2 shadow-sm ${
                    alert.severity === 'hazardous'
                      ? 'border-red-600 bg-red-50'
                      : 'border-orange-400 bg-orange-50'
                  }`}
                >
                  <CardContent className="py-4 px-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 text-sm font-semibold">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="uppercase">
                            {alert.alertType} · {alert.severity}
                          </span>
                          {alert.source && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-white/70 border border-white/80">
                              {alert.source === 'national'
                                ? 'National Alert'
                                : alert.source === 'pmd'
                                ? 'PMD'
                                : 'System'}
                            </span>
                          )}
                        </div>
                        <p className="font-medium mb-1">{alert.message}</p>
                        {alert.description && (
                          <p className="text-sm text-gray-700 mb-1">{alert.description}</p>
                        )}
                        <p className="text-xs text-gray-500">
                          {new Date(alert.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Safety Guidance */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="border-gray-200 shadow-md card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <Shield className="w-5 h-5 text-[#2A7E6A]" />
                Heat & Air Quality
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Stay indoors during peak heat and high AQI hours.</li>
                <li>Drink plenty of water; avoid heavy outdoor exercise.</li>
                <li>Use masks rated for PM2.5 on hazardous AQI days.</li>
                <li>Check the Dashboard for live AQI and temperature.</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <Waves className="w-5 h-5 text-[#2A7E6A]" />
                Floods & Heavy Rain
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Avoid walking or driving through flood water.</li>
                <li>Move valuables and electronics to higher ground.</li>
                <li>Prepare a go‑bag with essentials and documents.</li>
                <li>Follow local authority instructions and alerts.</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <Wind className="w-5 h-5 text-[#2A7E6A]" />
                Storms & Strong Winds
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Secure loose outdoor items that can blow away.</li>
                <li>Stay away from windows during intense storms.</li>
                <li>Unplug sensitive electronics to avoid surges.</li>
                <li>Stay tuned to verified weather and alert sources.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


