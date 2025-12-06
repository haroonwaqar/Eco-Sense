'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchCurrentEnvironment, EnvironmentalData, fetchAlerts, acknowledgeAlert, Alert } from '@/lib/api';
import { Thermometer, Droplets, Wind, RefreshCw, MapPin, CloudRain } from 'lucide-react';
import Link from 'next/link';
import { AlertBanner } from '@/components/AlertBanner';
import { FeedbackForm } from '@/components/FeedbackForm';

export default function Dashboard() {
  const [data, setData] = useState<EnvironmentalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Lahore');
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchCurrentEnvironment(city);
      setData(result);
      setLastUpdate(new Date());
    } catch (err: any) {
      setError(err.message || 'Failed to fetch environmental data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlertsData = async () => {
    try {
      setLoadingAlerts(true);
      const alertsData = await fetchAlerts(city, 24);
      setAlerts(alertsData);
    } catch (err) {
      console.error('Error fetching alerts:', err);
    } finally {
      setLoadingAlerts(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchAlertsData();
    // Auto-refresh every 10 minutes
    const interval = setInterval(() => {
      fetchData();
      fetchAlertsData();
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [city]);

  const handleAcknowledgeAlert = async (alertId: number) => {
    try {
      await acknowledgeAlert(alertId);
      setAlerts(alerts.filter(a => a.id !== alertId));
    } catch (err) {
      console.error('Error acknowledging alert:', err);
    }
  };

  const getAQIStatus = (aqi: number) => {
    if (aqi <= 50) return { label: 'Good', color: 'text-green-600', bg: 'bg-green-100' };
    if (aqi <= 100) return { label: 'Moderate', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    if (aqi <= 150) return { label: 'Unhealthy for Sensitive', color: 'text-orange-600', bg: 'bg-orange-100' };
    if (aqi <= 200) return { label: 'Unhealthy', color: 'text-red-600', bg: 'bg-red-100' };
    if (aqi <= 300) return { label: 'Very Unhealthy', color: 'text-purple-600', bg: 'bg-purple-100' };
    return { label: 'Hazardous', color: 'text-red-800', bg: 'bg-red-200' };
  };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return '#00E400';
    if (aqi <= 100) return '#FFFF00';
    if (aqi <= 150) return '#FF7E00';
    if (aqi <= 200) return '#FF0000';
    if (aqi <= 300) return '#8F3F97';
    return '#7E0023';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🌱 Eco Sense</h1>
          <p className="text-gray-600">Real-time Environmental Monitoring & Analytics</p>
        </div>

        {/* Navigation */}
        <div className="mb-6 flex gap-4">
          <Link
            href="/"
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
          >
            Dashboard
          </Link>
          <Link
            href="/analytics"
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Analytics
          </Link>
        </div>

        {/* City Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select City
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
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

        {/* Alert Banners */}
        {!loadingAlerts && alerts.length > 0 && (
          <AlertBanner alerts={alerts} onAcknowledge={handleAcknowledgeAlert} />
        )}

        {/* Stale Data Warning */}
        {data && data.isStale && (
          <Card className="mb-6 border-yellow-200 bg-yellow-50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-yellow-800">
                <RefreshCw className="w-5 h-5" />
                <div>
                  <div className="font-semibold">Data may be stale</div>
                  <div className="text-sm">Last update was more than 30 minutes ago. Please refresh.</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {loading && !data && (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-3 text-gray-600">Loading environmental data...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-600">{error}</p>
              <button
                onClick={fetchData}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Retry
              </button>
            </CardContent>
          </Card>
        )}

        {/* Data Cards */}
        {data && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
              {/* Temperature Card */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Temperature</CardTitle>
                  <Thermometer className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.temperature.toFixed(1)}°C</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {data.condition} - {data.description}
                  </p>
                </CardContent>
              </Card>

              {/* Humidity Card */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Humidity</CardTitle>
                  <Droplets className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.humidity}%</div>
                  <p className="text-xs text-muted-foreground mt-1">Relative humidity</p>
                </CardContent>
              </Card>

              {/* AQI Card */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Air Quality Index</CardTitle>
                  <Wind className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: getAQIColor(data.aqi) }}
                    >
                      {data.aqi}
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{data.aqi}</div>
                      <p className={`text-xs font-medium ${getAQIStatus(data.aqi).color}`}>
                        {getAQIStatus(data.aqi).label}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Rainfall Card */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Rainfall</CardTitle>
                  <CloudRain className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {data.rainfall !== null && data.rainfall !== undefined
                      ? `${data.rainfall.toFixed(1)}mm`
                      : 'N/A'}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {data.rainfall !== null && data.rainfall !== undefined
                      ? 'Precipitation rate'
                      : 'No rainfall data'}
                  </p>
                </CardContent>
              </Card>

              {/* Location Card */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Location</CardTitle>
                  <MapPin className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.city}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(data.timestamp).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* AQI Scale Reference */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>AQI Scale Reference</CardTitle>
                <CardDescription>Understanding Air Quality Index values</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                  {[
                    { range: '0-50', label: 'Good', color: '#00E400' },
                    { range: '51-100', label: 'Moderate', color: '#FFFF00' },
                    { range: '101-150', label: 'Unhealthy for Sensitive', color: '#FF7E00' },
                    { range: '151-200', label: 'Unhealthy', color: '#FF0000' },
                    { range: '201-300', label: 'Very Unhealthy', color: '#8F3F97' },
                    { range: '300+', label: 'Hazardous', color: '#7E0023' },
                  ].map((item) => (
                    <div
                      key={item.range}
                      className="p-3 rounded-lg text-center"
                      style={{ backgroundColor: `${item.color}20` }}
                    >
                      <div
                        className="w-full h-3 rounded mb-2"
                        style={{ backgroundColor: item.color }}
                      />
                      <div className="text-xs font-semibold">{item.range}</div>
                      <div className="text-xs text-gray-600">{item.label}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Last Update */}
            {lastUpdate && (
              <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  <span>Last updated: {lastUpdate.toLocaleTimeString()}</span>
                </div>
                <button
                  onClick={() => {
                    fetchData();
                    fetchAlertsData();
                  }}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh Now
                </button>
              </div>
            )}

            {/* Feedback Form */}
            <FeedbackForm city={city} />
          </>
        )}
      </div>
    </div>
  );
}
