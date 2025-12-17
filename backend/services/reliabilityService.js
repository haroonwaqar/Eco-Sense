import prisma from '../lib/prisma.js';
import axios from 'axios';
import { CONFIG } from '../lib/config.js';

// Use configuration from config file
const STALE_DATA_THRESHOLD_MINUTES = CONFIG.STALE_DATA_THRESHOLD_MINUTES;
const MAX_RETRIES = CONFIG.MAX_RETRIES;
const RETRY_DELAY_MS = CONFIG.RETRY_DELAY_MS;

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff(fn, maxRetries = MAX_RETRIES, delay = RETRY_DELAY_MS) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      const backoffDelay = delay * Math.pow(2, attempt - 1);
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Attempt ${attempt} failed, retrying in ${backoffDelay}ms...`);
      }
      await new Promise(resolve => setTimeout(resolve, backoffDelay));
    }
  }
}

/**
 * Check if data is stale and mark it in database
 */
export async function checkAndMarkStaleData() {
  const threshold = new Date();
  threshold.setMinutes(threshold.getMinutes() - STALE_DATA_THRESHOLD_MINUTES);

  try {
    // Mark old data as stale
    const result = await prisma.environmentalData.updateMany({
      where: {
        timestamp: {
          lt: threshold
        },
        isStale: false
      },
      data: {
        isStale: true
      }
    });

    if (result.count > 0) {
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Marked ${result.count} records as stale`);
      }
    }

    return result.count;
  } catch (error) {
    console.error('Error marking stale data:', error);
    throw error;
  }
}

/**
 * Get the latest data for a city and check if it's stale
 */
export async function getLatestDataWithStaleCheck(city) {
  const latest = await prisma.environmentalData.findFirst({
    where: { city },
    orderBy: { timestamp: 'desc' }
  });

  if (!latest) {
    return { data: null, isStale: true, ageMinutes: null };
  }

  const ageMs = new Date().getTime() - latest.timestamp.getTime();
  const ageMinutes = Math.floor(ageMs / 60000);
  const isStale = ageMinutes > STALE_DATA_THRESHOLD_MINUTES || latest.isStale;

  return {
    data: latest,
    isStale,
    ageMinutes
  };
}

/**
 * Log system failure
 */
export async function logSystemFailure(service, error, context = {}) {
  try {
    // In a production system, you'd use a proper logging service
    // For now, we'll log to console and optionally to a file
    const logEntry = {
      timestamp: new Date().toISOString(),
      service,
      error: error.message || String(error),
      stack: error.stack,
      context
    };

    console.error('SYSTEM FAILURE:', JSON.stringify(logEntry, null, 2));

    // You could also store this in a database table for review
    // await prisma.systemLog.create({ data: logEntry });

    return logEntry;
  } catch (logError) {
    console.error('Failed to log system failure:', logError);
  }
}

/**
 * Fallback: Get cached data when API fails
 */
export async function getFallbackData(city) {
  try {
    const latest = await prisma.environmentalData.findFirst({
      where: { city },
      orderBy: { timestamp: 'desc' }
    });

    if (latest) {
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Using fallback cached data for ${city} (from ${latest.timestamp})`);
      }
      return latest;
    }

    return null;
  } catch (error) {
    console.error('Error getting fallback data:', error);
    return null;
  }
}

