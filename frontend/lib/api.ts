import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface EnvironmentalData {
  id: number;
  city: string;
  temperature: number;
  humidity: number;
  aqi: number;
  condition: string;
  timestamp: string;
  aqiStatus?: string;
  aqiColor?: string;
  description?: string;
}

export interface HistoricalDataResponse {
  success: boolean;
  data: EnvironmentalData[];
  summary: {
    averageAQI: number;
    averageTemperature: number;
    totalReadings: number;
    period: string;
  };
}

export async function fetchCurrentEnvironment(city: string = 'Lahore'): Promise<EnvironmentalData> {
  try {
    const response = await axios.get(`${API_URL}/api/environment`, {
      params: { city }
    });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch environmental data');
  } catch (error: any) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    if (error.message) {
      throw error;
    }
    throw new Error('Failed to connect to the server. Please check if the backend is running.');
  }
}

export async function fetchHistoricalData(
  city: string = 'Lahore',
  range: string = '7d'
): Promise<HistoricalDataResponse> {
  try {
    const response = await axios.get(`${API_URL}/api/environment/history`, {
      params: { city, range }
    });
    if (response.data.success) {
      return response.data;
    }
    throw new Error(response.data.error || 'Failed to fetch historical data');
  } catch (error: any) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    if (error.message) {
      throw error;
    }
    throw new Error('Failed to connect to the server. Please check if the backend is running.');
  }
}
