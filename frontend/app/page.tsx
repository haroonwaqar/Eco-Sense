'use client';

import { useEffect, useState } from 'react';
import { fetchCurrentEnvironment, EnvironmentalData, fetchAlerts, acknowledgeAlert, Alert } from '@/lib/api';
import { Thermometer, Droplets, Wind, CloudRain, RefreshCw } from 'lucide-react';
import { AlertBanner } from '@/components/AlertBanner';
import { DataStatusChip } from '@/components/DataStatusChip';
import { LiveStatCard } from '@/components/LiveStatCard';
import { TopNavigation } from '@/components/TopNavigation';

export default function Dashboard() {
  const [data, setData] = useState<EnvironmentalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Lahore');
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchCurrentEnvironment(city);
      setData(result);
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
    // Auto-refresh every 60 seconds
    const interval = setInterval(() => {
      fetchData();
      fetchAlertsData();
    }, 60000);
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

  const getAQIStatus = (aqi: number): 'safe' | 'moderate' | 'unhealthy' | 'hazardous' => {
    if (aqi <= 50) return 'safe';
    if (aqi <= 100) return 'moderate';
    if (aqi <= 200) return 'unhealthy';
    return 'hazardous';
  };

  const getAQIStatusText = (aqi: number) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  };

  const getTemperatureStatus = (temp: number): 'safe' | 'moderate' | 'unhealthy' | 'hazardous' => {
    if (temp >= 0 && temp <= 35) return 'safe';
    if (temp > 35 && temp <= 40) return 'moderate';
    if (temp > 40 && temp <= 45) return 'unhealthy';
    return 'hazardous';
  };

  const getHumidityStatus = (humidity: number): 'safe' | 'moderate' | 'unhealthy' | 'hazardous' => {
    if (humidity >= 30 && humidity <= 70) return 'safe';
    if (humidity > 70 && humidity <= 85) return 'moderate';
    if (humidity > 85 && humidity <= 95) return 'unhealthy';
    return 'hazardous';
  };

  const getRainfallStatus = (rainfall: number | null | undefined): 'safe' | 'moderate' | 'unhealthy' | 'hazardous' => {
    if (!rainfall || rainfall === 0) return 'safe';
    if (rainfall > 0 && rainfall <= 10) return 'safe';
    if (rainfall > 10 && rainfall <= 50) return 'moderate';
    if (rainfall > 50 && rainfall <= 100) return 'unhealthy';
    return 'hazardous';
  };

  const getDataStatus = (): 'live' | 'stale' | 'error' => {
    if (error) return 'error';
    if (data?.isStale) return 'stale';
    return 'live';
  };

  const hasHazardousAlert = alerts.some(a => a.severity === 'hazardous' && !a.acknowledged);

  return (
    <div className="min-h-screen bg-[#F7FDF9]">
      <TopNavigation />

      {/* Alert Sticky Banner */}
      {!loadingAlerts && alerts.length > 0 && (
        <AlertBanner alerts={alerts} onAcknowledge={handleAcknowledgeAlert} />
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-2">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                Live Environmental Status 🌍
              </h1>
              <p className="text-gray-600 text-lg">Data auto-updates every 60 seconds.</p>
            </div>
            <div className="flex items-center gap-3">
              <DataStatusChip status={getDataStatus()} />
            </div>
          </div>
        </div>

        {/* City Selector */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Select City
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

        {/* Loading State */}
        {loading && !data && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2A7E6A]"></div>
            <span className="mt-4 text-gray-600 font-medium">Loading environmental data...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
            <p className="text-red-700 font-semibold">Error Loading Data</p>
            <p className="text-red-600 text-sm mb-4">{error}</p>
            <button
              onClick={fetchData}
              className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-medium"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Data Cards */}
        {data && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* AQI Card */}
            <LiveStatCard
              title="AQI"
              value={data.aqi}
              status={getAQIStatus(data.aqi)}
              icon={<Wind className="w-5 h-5" />}
              subtitle={`Status: ${getAQIStatusText(data.aqi)} ${getAQIStatus(data.aqi) === 'hazardous' ? '🚨' : ''}`}
              pulse={hasHazardousAlert && alerts.some(a => a.alertType === 'aqi' && a.severity === 'hazardous')}
            />

            {/* Temperature Card */}
            <LiveStatCard
              title="Temperature"
              value={`${data.temperature.toFixed(1)}°C`}
              status={getTemperatureStatus(data.temperature)}
              icon={<Thermometer className="w-5 h-5" />}
              subtitle={data.condition}
            />

            {/* Humidity Card */}
            <LiveStatCard
              title="Humidity"
              value={`${data.humidity}%`}
              status={getHumidityStatus(data.humidity)}
              icon={<Droplets className="w-5 h-5" />}
              subtitle="Relative humidity"
            />

            {/* Rainfall Card */}
            <LiveStatCard
              title="Rainfall"
              value={data.rainfall !== null && data.rainfall !== undefined ? `${data.rainfall.toFixed(1)}mm` : 'N/A'}
              status={getRainfallStatus(data.rainfall)}
              icon={<CloudRain className="w-5 h-5" />}
              subtitle={data.rainfall !== null && data.rainfall !== undefined ? 'Precipitation rate' : 'No data'}
            />
          </div>
        )}

        {/* Manual Refresh Button */}
        {data && (
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => {
                fetchData();
                fetchAlertsData();
              }}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#2A7E6A] text-white rounded-xl hover:bg-[#1f5f4f] transition-all disabled:opacity-50 shadow-md font-medium"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
