'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchHistoricalData } from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TopNavigation } from '@/components/TopNavigation';
import { Download } from 'lucide-react';

export default function HistoryPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('Lahore');
  const [range, setRange] = useState('7d');
  const [activeTab, setActiveTab] = useState<'aqi' | 'temperature' | 'humidity' | 'rainfall'>('aqi');
  const [useOpenWeatherAPI, setUseOpenWeatherAPI] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const result = await fetchHistoricalData(city, range, useOpenWeatherAPI);
        setData(result);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [city, range, useOpenWeatherAPI]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const days = parseInt(range.replace('d', '')) || 7;
    
    // For longer ranges, show just the date. For shorter ranges, show date and time
    if (days > 30) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } else if (days > 7) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  };

  const getRangeLabel = () => {
    const days = parseInt(range.replace('d', '')) || 7;
    if (days === 7) return 'past 7 days';
    if (days === 30) return 'past 30 days';
    if (days === 90) return 'past 90 days';
    if (days === 365) return 'past year';
    return `past ${days} days`;
  };

  const chartData = data?.data.map((item: any) => ({
    date: formatDate(item.timestamp),
    timestamp: item.timestamp,
    temperature: item.temperature,
    aqi: item.aqi,
    humidity: item.humidity,
    rainfall: item.rainfall || 0,
  })) || [];

  const getChartConfig = () => {
    switch (activeTab) {
      case 'aqi':
        return {
          dataKey: 'aqi',
          color: '#ef4444',
          name: 'AQI',
          yAxisDomain: [0, 'auto'] as [number | 'auto', number | 'auto'],
        };
      case 'temperature':
        return {
          dataKey: 'temperature',
          color: '#f97316',
          name: 'Temperature (°C)',
          yAxisDomain: [0, 'auto'] as [number | 'auto', number | 'auto'],
        };
      case 'humidity':
        return {
          dataKey: 'humidity',
          color: '#3b82f6',
          name: 'Humidity (%)',
          yAxisDomain: [0, 100] as [number, number],
        };
      case 'rainfall':
        return {
          dataKey: 'rainfall',
          color: '#06b6d4',
          name: 'Rainfall (mm)',
          yAxisDomain: [0, 'auto'] as [number | 'auto', number | 'auto'],
        };
    }
  };

  const handleDownloadCSV = () => {
    if (!data || !chartData.length) return;

    const headers = ['Date', 'Temperature (°C)', 'Humidity (%)', 'AQI', 'Rainfall (mm)'];
    const rows = chartData.map((item: any) => [
      item.date,
      item.temperature,
      item.humidity,
      item.aqi,
      item.rainfall || 0,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row: any[]) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecosense-${city}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const chartConfig = getChartConfig();

  return (
    <div className="min-h-screen bg-[#F7FDF9]">
      <TopNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            📊 Environmental History Analytics
          </h1>
          <p className="text-gray-600">Historical data and trends for the {getRangeLabel()}</p>
        </div>

        {/* Filters */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select City
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A7E6A] focus:border-[#2A7E6A] bg-white"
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
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Time Range
            </label>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A7E6A] focus:border-[#2A7E6A] bg-white"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="180d">Last 6 Months</option>
              <option value="365d">Last Year</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Data Source
            </label>
            <div className="flex items-center gap-3 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useOpenWeatherAPI}
                  onChange={(e) => setUseOpenWeatherAPI(e.target.checked)}
                  className="w-4 h-4 text-[#2A7E6A] border-gray-300 rounded focus:ring-[#2A7E6A]"
                />
                <span className="text-sm text-gray-700">Use OpenWeather API</span>
              </label>
              {data?.source && (
                <span className="text-xs text-gray-500">
                  ({data.source === 'openweather' ? '🌐 API' : '💾 Database'})
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {useOpenWeatherAPI || parseInt(range.replace('d', '')) > 30
                ? 'Fetching from OpenWeather Historical API (up to 1 year)'
                : 'Using cached database data'}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-gray-200">
          {[
            { id: 'aqi' as const, label: 'AQI' },
            { id: 'temperature' as const, label: 'Temperature' },
            { id: 'humidity' as const, label: 'Humidity' },
            { id: 'rainfall' as const, label: 'Rainfall' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[#2A7E6A] text-[#2A7E6A]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2A7E6A]"></div>
          </div>
        ) : chartData.length === 0 ? (
          <Card className="border-gray-200">
            <CardContent className="pt-6 text-center py-12">
              <p className="text-gray-500">No historical data available</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="mb-6 border-gray-200 shadow-md">
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="date"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval={
                        chartData.length > 0 && parseInt(range.replace('d', '')) > 30
                          ? Math.max(1, Math.floor(chartData.length / 15))
                          : "preserveStartEnd"
                      }
                      stroke="#6b7280"
                      fontSize={12}
                    />
                    <YAxis domain={chartConfig.yAxisDomain} stroke="#6b7280" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey={chartConfig.dataKey}
                      stroke={chartConfig.color}
                      strokeWidth={3}
                      name={chartConfig.name}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={handleDownloadCSV}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#2A7E6A] text-white rounded-xl hover:bg-[#1f5f4f] transition-all shadow-md font-medium"
              >
                <Download className="w-4 h-4" />
                Download CSV
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

