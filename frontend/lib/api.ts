import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface EnvironmentalData {
  id: number;
  city: string;
  temperature: number;
  humidity: number;
  aqi: number;
  rainfall?: number;
  condition: string;
  timestamp: string;
  isStale?: boolean;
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
    averageRainfall?: number;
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

export interface Alert {
  id: number;
  city: string;
  alertType: 'aqi' | 'temperature' | 'humidity' | 'rainfall';
  severity: 'warning' | 'critical' | 'hazardous';
  message: string;
  value: number;
  threshold: number;
  timestamp: string;
  acknowledged: boolean;
}

export async function fetchAlerts(city: string = 'Lahore', hours: number = 24): Promise<Alert[]> {
  try {
    const response = await axios.get(`${API_URL}/api/alerts`, {
      params: { city, hours }
    });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch alerts');
  } catch (error: any) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    return []; // Return empty array on error, don't break the UI
  }
}

export async function acknowledgeAlert(alertId: number): Promise<void> {
  try {
    const response = await axios.post(`${API_URL}/api/alerts/${alertId}/acknowledge`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to acknowledge alert');
    }
  } catch (error: any) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error('Failed to acknowledge alert');
  }
}

export interface FeedbackData {
  city?: string;
  rating: number;
  comment?: string;
  email?: string;
}

export async function submitFeedback(feedback: FeedbackData): Promise<void> {
  try {
    const response = await axios.post(`${API_URL}/api/feedback`, feedback);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to submit feedback');
    }
  } catch (error: any) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error('Failed to submit feedback');
  }
}
