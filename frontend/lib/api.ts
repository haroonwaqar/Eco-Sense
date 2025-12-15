import axios from 'axios';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://ecosense-production-6569.up.railway.app';

export interface EnvironmentalData {
  id: number;
  city: string;
  temperature: number;
  feelsLike?: number;
  humidity: number;
  pressure?: number;
  aqi: number;
  rainfall?: number;
  snow?: number;
  condition: string;
  description?: string;
  windSpeed?: number;
  windDirection?: number;
  visibility?: number;
  cloudiness?: number;
  icon?: string;
  timestamp: string;
  isStale?: boolean;
  aqiStatus?: string;
  aqiColor?: string;
  // Extended data
  tempMin?: number;
  tempMax?: number;
  seaLevel?: number;
  groundLevel?: number;
  windGust?: number;
  sunrise?: string;
  sunset?: string;
  country?: string;
  aqiComponents?: {
    co?: number;
    no?: number;
    no2?: number;
    o3?: number;
    so2?: number;
    pm2_5?: number;
    pm10?: number;
    nh3?: number;
  };
  aqiLevel?: number;
  hourlyForecast?: Array<{
    timestamp: string;
    temperature: number;
    feelsLike: number;
    humidity: number;
    pressure: number;
    condition: string;
    description: string;
    icon: string;
    windSpeed: number;
    windDirection: number;
    cloudiness: number;
    visibility?: number;
    rainfall: number;
    snow: number;
  }>;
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
  range: string = '7d',
  useAPI: boolean = false
): Promise<HistoricalDataResponse> {
  try {
    const response = await axios.get(`${API_URL}/api/environment/history`, {
      params: { city, range, useAPI: useAPI ? 'true' : 'false' }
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
  alertType: 'aqi' | 'temperature' | 'humidity' | 'rainfall' | 'weather';
  severity: 'warning' | 'critical' | 'hazardous';
  message: string;
  value?: number;
  threshold?: number;
  timestamp: string;
  acknowledged: boolean;
  source?: 'system' | 'national' | 'pmd';
  alertId?: string;
  startTime?: string;
  endTime?: string;
  sender?: string;
  event?: string;
  description?: string;
  tags?: string;
}

export async function fetchAlerts(city: string = 'Lahore', hours: number = 24, refreshNational: boolean = false): Promise<Alert[]> {
  try {
    const response = await axios.get(`${API_URL}/api/alerts`, {
      params: { city, hours, refreshNational: refreshNational ? 'true' : 'false' }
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

export interface ChatReply {
  reply: string;
  metadata?: any;
}

export async function sendChatMessage(message: string): Promise<ChatReply> {
  try {
    const response = await axios.post(`${API_URL}/api/chat`, { message });
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.detail) {
      throw new Error(error.response.data.detail);
    }
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    if (error.code === 'ECONNREFUSED' || error.message?.includes('ECONNREFUSED')) {
      throw new Error('Unable to connect to the chatbot service. Please check if the backend is running.');
    }
    throw new Error(error.message || 'Failed to get response from chatbot');
  }
}
