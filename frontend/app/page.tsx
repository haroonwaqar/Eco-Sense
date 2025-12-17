'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { fetchCurrentEnvironment, EnvironmentalData, fetchAlerts, acknowledgeAlert, Alert } from '@/lib/api';
import { Thermometer, Droplets, Wind, CloudRain, RefreshCw, Gauge, Eye, Cloud, Snowflake, Sun, Moon, AlertTriangle } from 'lucide-react';
import { AlertBanner } from '@/components/AlertBanner';
import { DataStatusChip } from '@/components/DataStatusChip';
import { LiveStatCard } from '@/components/LiveStatCard';
import { TopNavigation } from '@/components/TopNavigation';
import { CitySelector } from '@/components/CitySelector';
import {
  getAQIStatus,
  getAQIStatusText,
  getTemperatureStatus,
  getHumidityStatus,
  getRainfallStatus,
  getDataStatus,
  convertWindSpeedToKmh,
} from '@/lib/environmentUtils';
import { getNaturalHazards } from '@/lib/hazardDetection';
import { DEFAULT_CITY, REFRESH_INTERVAL } from '@/lib/constants';

export default function Dashboard() {
  const [data, setData] = useState<EnvironmentalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState<string>(DEFAULT_CITY);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchCurrentEnvironment(city);
      setData(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch environmental data';
      setError(errorMessage);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, [city]);

  const fetchAlertsData = useCallback(async (refreshNational: boolean = false) => {
    try {
      setLoadingAlerts(true);
      const alertsData = await fetchAlerts(city, 24, refreshNational);
      setAlerts(alertsData);
    } catch (err) {
      console.error('Error fetching alerts:', err);
    } finally {
      setLoadingAlerts(false);
    }
  }, [city]);

  useEffect(() => {
    fetchData();
    fetchAlertsData(true); // Refresh national alerts on initial load
    // Auto-refresh at defined interval
    const interval = setInterval(() => {
      fetchData();
      fetchAlertsData(false); // Don't refresh national alerts on every auto-refresh (rate limit)
    }, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [city, fetchData, fetchAlertsData]);

  const handleAcknowledgeAlert = useCallback(async (alertId: number) => {
    try {
      await acknowledgeAlert(alertId);
      setAlerts((prevAlerts) => prevAlerts.filter((a) => a.id !== alertId));
    } catch (err) {
      console.error('Error acknowledging alert:', err);
    }
  }, []);

  const handleManualRefresh = useCallback(() => {
    fetchData();
    fetchAlertsData(true); // Refresh national alerts on manual refresh
  }, [fetchData, fetchAlertsData]);

  // Memoized computed values
  const dataStatus = useMemo(() => getDataStatus(error, data?.isStale), [error, data?.isStale]);
  
  const hasHazardousAlert = useMemo(
    () => alerts.some((a) => a.severity === 'hazardous' && !a.acknowledged),
    [alerts]
  );

  const hazards = useMemo(() => {
    if (!data) return [];
    return getNaturalHazards(data);
  }, [data]);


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
              <DataStatusChip status={dataStatus} />
            </div>
          </div>
        </div>

        {/* City Selector */}
        <div className="mb-6">
          <CitySelector value={city} onChange={(newCity) => setCity(newCity)} />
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
            <>
              {/* Primary Metrics - 4 cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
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
                subtitle={data.feelsLike ? `Feels like ${data.feelsLike.toFixed(1)}°C` : data.condition}
              />

              {/* Humidity Card */}
              <LiveStatCard
                title="Humidity"
                value={`${data.humidity}%`}
                status={getHumidityStatus(data.humidity)}
                icon={<Droplets className="w-5 h-5" />}
                subtitle="Relative humidity"
              />

              {/* Pressure Card */}
              <LiveStatCard
                title="Pressure"
                value={data.pressure ? `${data.pressure.toFixed(0)} hPa` : 'N/A'}
                status="safe"
                icon={<Gauge className="w-5 h-5" />}
                subtitle={data.pressure ? 'Atmospheric pressure' : 'No data'}
              />
            </div>

            {/* Secondary Metrics - 4 cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {/* Wind Speed Card */}
              <LiveStatCard
                title="Wind Speed"
                value={data.windSpeed !== undefined ? `${convertWindSpeedToKmh(data.windSpeed).toFixed(1)} km/h` : 'N/A'}
                status="safe"
                icon={<Wind className="w-5 h-5" />}
                subtitle={data.windDirection !== undefined ? `Direction: ${data.windDirection}°` : 'No data'}
              />

              {/* Visibility Card */}
              <LiveStatCard
                title="Visibility"
                value={data.visibility !== undefined ? `${data.visibility.toFixed(1)} km` : 'N/A'}
                status="safe"
                icon={<Eye className="w-5 h-5" />}
                subtitle={data.visibility ? 'Atmospheric visibility' : 'No data'}
              />

              {/* Cloudiness Card */}
              <LiveStatCard
                title="Cloudiness"
                value={data.cloudiness !== undefined ? `${data.cloudiness}%` : 'N/A'}
                status="safe"
                icon={<Cloud className="w-5 h-5" />}
                subtitle={data.cloudiness !== undefined ? 'Cloud cover' : 'No data'}
              />

              {/* Rainfall/Snow Card */}
              <LiveStatCard
                title={data.snow && data.snow > 0 ? "Snow" : "Rainfall"}
                value={
                  data.snow && data.snow > 0
                    ? `${data.snow.toFixed(1)}mm`
                    : data.rainfall !== null && data.rainfall !== undefined
                    ? `${data.rainfall.toFixed(1)}mm`
                    : 'N/A'
                }
                status={getRainfallStatus(data.rainfall || data.snow)}
                icon={data.snow && data.snow > 0 ? <Snowflake className="w-5 h-5" /> : <CloudRain className="w-5 h-5" />}
                subtitle={data.rainfall !== null || data.snow ? 'Precipitation' : 'No data'}
              />
            </div>

            {/* Extended Info Section */}
            {(data.tempMin || data.tempMax || data.sunrise || data.sunset || data.country || data.timestamp) && (
              <div className="bg-white rounded-xl p-6 shadow-md mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {data.tempMin !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">Min Temperature</p>
                      <p className="text-lg font-semibold text-gray-800">{data.tempMin.toFixed(1)}°C</p>
                    </div>
                  )}
                  {data.tempMax !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">Max Temperature</p>
                      <p className="text-lg font-semibold text-gray-800">{data.tempMax.toFixed(1)}°C</p>
                    </div>
                  )}
                  {data.country && (
                    <div>
                      <p className="text-sm text-gray-600">Country</p>
                      <p className="text-lg font-semibold text-gray-800">{data.country}</p>
                    </div>
                  )}
                  {data.sunrise && (
                    <div>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Sun className="w-4 h-4" /> Sunrise
                      </p>
                      <p className="text-lg font-semibold text-gray-800">
                        {new Date(data.sunrise).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  )}
                  {data.sunset && (
                    <div>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Moon className="w-4 h-4" /> Sunset
                      </p>
                      <p className="text-lg font-semibold text-gray-800">
                        {new Date(data.sunset).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  )}
                  {data.timestamp && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">Last Updated</p>
                      <p className="text-lg font-semibold text-gray-800">
                        {new Date(data.timestamp).toLocaleString()}
                        {data.isStale && ' (stale)'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Air Quality Components */}
            {data.aqiComponents && (
              <div className="bg-white rounded-xl p-6 shadow-md mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Air Quality Components</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {data.aqiComponents.pm2_5 !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">PM2.5</p>
                      <p className="text-lg font-semibold text-gray-800">{data.aqiComponents.pm2_5.toFixed(1)} μg/m³</p>
                    </div>
                  )}
                  {data.aqiComponents.pm10 !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">PM10</p>
                      <p className="text-lg font-semibold text-gray-800">{data.aqiComponents.pm10.toFixed(1)} μg/m³</p>
                    </div>
                  )}
                  {data.aqiComponents.o3 !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">Ozone (O₃)</p>
                      <p className="text-lg font-semibold text-gray-800">{data.aqiComponents.o3.toFixed(1)} μg/m³</p>
                    </div>
                  )}
                  {data.aqiComponents.no2 !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">NO₂</p>
                      <p className="text-lg font-semibold text-gray-800">{data.aqiComponents.no2.toFixed(1)} μg/m³</p>
                    </div>
                  )}
                  {data.aqiComponents.so2 !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">SO₂</p>
                      <p className="text-lg font-semibold text-gray-800">{data.aqiComponents.so2.toFixed(1)} μg/m³</p>
                    </div>
                  )}
                  {data.aqiComponents.co !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">CO</p>
                      <p className="text-lg font-semibold text-gray-800">{data.aqiComponents.co.toFixed(1)} μg/m³</p>
                    </div>
                  )}
                  {data.aqiComponents.nh3 !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">NH₃</p>
                      <p className="text-lg font-semibold text-gray-800">{data.aqiComponents.nh3.toFixed(1)} μg/m³</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Wind & Pressure Details */}
            {(data.windGust !== undefined || data.seaLevel !== undefined || data.groundLevel !== undefined) && (
              <div className="bg-white rounded-xl p-6 shadow-md mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Wind & Pressure Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {data.windGust !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">Wind Gust</p>
                      <p className="text-lg font-semibold text-gray-800">{convertWindSpeedToKmh(data.windGust).toFixed(1)} km/h</p>
                    </div>
                  )}
                  {data.seaLevel !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">Sea Level Pressure</p>
                      <p className="text-lg font-semibold text-gray-800">{data.seaLevel.toFixed(0)} hPa</p>
                    </div>
                  )}
                  {data.groundLevel !== undefined && (
                    <div>
                      <p className="text-sm text-gray-600">Ground Level Pressure</p>
                      <p className="text-lg font-semibold text-gray-800">{data.groundLevel.toFixed(0)} hPa</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Hourly Forecast */}
            {data.hourlyForecast && data.hourlyForecast.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-md mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">24-Hour Forecast</h3>
                <div className="overflow-x-auto">
                  <div className="flex gap-4 pb-4">
                    {data.hourlyForecast.slice(0, 12).map((forecast, idx) => (
                      <div key={idx} className="flex-shrink-0 w-24 text-center">
                        <p className="text-xs text-gray-600 mb-2">
                          {new Date(forecast.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <div className="text-2xl mb-1">{forecast.temperature.toFixed(0)}°</div>
                        <p className="text-xs text-gray-500">{forecast.condition}</p>
                        {forecast.rainfall > 0 && (
                          <p className="text-xs text-blue-600 mt-1">💧 {forecast.rainfall.toFixed(1)}mm</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Natural Hazards Section */}
            {hazards.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-md mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-6 h-6 text-orange-500" />
                  <h3 className="text-lg font-semibold text-gray-800">Natural Hazards</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {hazards.map((hazard, idx) => (
                    <div
                      key={idx}
                      className={`${hazard.color} text-white rounded-lg p-4 flex items-start gap-3 shadow-md`}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {hazard.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-sm">{hazard.title}</h4>
                          <span className="text-xs bg-white/20 px-2 py-0.5 rounded capitalize">
                            {hazard.severity}
                          </span>
                        </div>
                        <p className="text-sm text-white/90">{hazard.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </>
        )}

        {/* Manual Refresh Button */}
        {data && (
          <div className="mt-6 flex justify-end">
            <div className="flex gap-3">
              <button
                onClick={handleManualRefresh}
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#2A7E6A] text-white rounded-xl hover:bg-[#1f5f4f] transition-all disabled:opacity-50 shadow-md font-medium"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh Data
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}