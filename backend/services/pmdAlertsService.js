import axios from 'axios';
import { load } from 'cheerio';
import prisma from '../lib/prisma.js';

const PMD_ALERTS_URL = 'https://www.pmd.gov.pk/en/latest-weather-alerts.php';

/**
 * Fetch and parse PMD weather alerts from HTML page
 */
export async function fetchPMDAlerts() {
  try {
    // Fetch the HTML page
    const response = await axios.get(PMD_ALERTS_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 15000
    });
    
    const html = response.data;
    const $ = load(html);
    
    const alerts = [];
    
    // Remove script, style, and navigation elements to reduce noise
    $('script, style, nav, header, footer, .navbar, .menu, .navigation').remove();
    
    // Pattern 1: Look for CAP (Common Alerting Protocol) alerts - PMD uses CAP format
    $('[class*="cap"], [id*="cap"], [class*="alert-content"], [id*="alert-content"]').each((index, element) => {
      const $el = $(element);
      const text = $el.text().trim();
      
      if (isValidAlert(text)) {
        const alert = parseAlertText(text);
        if (alert) {
          alerts.push(alert);
        }
      }
    });
    
    // Pattern 2: Look for alert tables or structured alert sections
    $('table').each((index, table) => {
      const $table = $(table);
      const tableText = $table.text().trim();
      
      // Check if this table contains alert information
      if (isValidAlert(tableText) && !isNavigationTable($table)) {
        // Try to extract rows as separate alerts
        $table.find('tr').each((idx, row) => {
          const $row = $(row);
          const rowText = $row.text().trim();
          
          if (isValidAlert(rowText) && rowText.length > 50) {
            const alert = parseAlertText(rowText);
            if (alert) {
              alerts.push(alert);
            }
          }
        });
      }
    });
    
    // Pattern 3: Look for div/paragraph elements with alert keywords
    $('div, p, article, section').each((index, element) => {
      const $el = $(element);
      const text = $el.text().trim();
      
      // Skip if it's too short, contains JS code, or is navigation
      if (text.length < 100) return;
      if (/function|var |let |const |jQuery|\$\(|\.on\(|\.modal/i.test(text)) return;
      if (/Daily Forecast|3 Days Forecast|Weekly Forecast|About PMD|Navigation|Menu/i.test(text)) return;
      
      // Look for actual weather alert content - more specific patterns
      const hasWeatherKeywords = /(?:torrential|heavy|severe|extreme|warning|alert|advisory).*(?:rain|snow|storm|wind|flood|heat|cold|fog|dust|thunderstorm|hail)/i.test(text);
      const hasDateRange = /(?:from|until|till|to).*\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)/i.test(text);
      const hasPMDKeywords = /(?:predicted|expected|forecast|warning|alert).*(?:parts|areas|regions|districts|provinces|country)/i.test(text);
      
      // Must have substantial content about weather conditions
      const hasSubstantialContent = /(?:predicted|expected|forecast|warning|alert|advisory).{20,}/i.test(text);
      
      if (hasWeatherKeywords && (hasDateRange || hasPMDKeywords) && hasSubstantialContent) {
        const alert = parseAlertText(text);
        if (alert) {
          // Check if this is a more complete version of an existing alert
          const existingIndex = alerts.findIndex(a => {
            const similarity = calculateSimilarity(a.description, alert.description);
            return similarity > 0.6;
          });
          
          if (existingIndex >= 0) {
            // Replace with longer/more complete version
            if (alert.description.length > alerts[existingIndex].description.length) {
              alerts[existingIndex] = alert;
            }
          } else {
            alerts.push(alert);
          }
        }
      }
    });
    
    // Pattern 4: If still no alerts, try extracting from main content area
    if (alerts.length === 0) {
      const mainContent = $('main, .content, .main-content, #content, .container, .wrapper').first().text();
      
      // Split by double newlines and look for alert-like paragraphs
      const paragraphs = mainContent.split(/\n{2,}|\r\n{2,}/);
      
      paragraphs.forEach(para => {
        const trimmed = para.trim();
        if (isValidAlert(trimmed) && trimmed.length > 100) {
          const alert = parseAlertText(trimmed);
          if (alert && !alerts.some(a => calculateSimilarity(a.description, alert.description) > 0.7)) {
            alerts.push(alert);
          }
        }
      });
    }
    
    // Remove duplicates and filter out low-quality alerts
    const uniqueAlerts = [];
    alerts.forEach(alert => {
      // Skip if description is too generic or short
      if (alert.description.length < 100) return;
      if (/^Weather Forecasting|^Flood Forecasting|^Tropical Cyclone|^Latest CAP Alerts$/i.test(alert.description)) return;
      
      // Clean up description - remove "Latest CAP Alerts" prefix if present
      alert.description = alert.description.replace(/^Latest CAP Alerts\s*/i, '').trim();
      
      // Check for duplicates - use stricter matching
      const isDuplicate = uniqueAlerts.some(existing => {
        // Check if they're about the same event (same date range and similar content)
        const similarity = calculateSimilarity(existing.description, alert.description);
        const sameDate = existing.date && alert.date && existing.date === alert.date;
        const sameEvent = existing.event === alert.event;
        
        // If high similarity OR same event + same date, consider duplicate
        return similarity > 0.7 || (sameEvent && sameDate && similarity > 0.5);
      });
      
      if (!isDuplicate) {
        // If similar to existing but not duplicate, merge descriptions (keep longer one)
        const similarIndex = uniqueAlerts.findIndex(existing => {
          const similarity = calculateSimilarity(existing.description, alert.description);
          return similarity > 0.6 && similarity <= 0.7;
        });
        
        if (similarIndex >= 0) {
          // Merge: keep the longer, more complete description
          const existing = uniqueAlerts[similarIndex];
          if (alert.description.length > existing.description.length) {
            uniqueAlerts[similarIndex] = alert;
          }
        } else {
          uniqueAlerts.push(alert);
        }
      }
    });
    
    // Sort by severity (hazardous first) and length (more detailed first)
    uniqueAlerts.sort((a, b) => {
      const severityOrder = { 'hazardous': 3, 'critical': 2, 'warning': 1 };
      const severityDiff = (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
      if (severityDiff !== 0) return severityDiff;
      return b.description.length - a.description.length;
    });
    
    return uniqueAlerts;
  } catch (error) {
    console.error('Error fetching PMD alerts:', error.message);
    throw error;
  }
}

/**
 * Check if text is a valid alert (not navigation/noise)
 */
function isValidAlert(text) {
  if (!text || text.length < 50) return false;
  
  // Exclude navigation, menus, JavaScript code
  const excludePatterns = [
    /function\s*\(|var\s+\w+|let\s+\w+|const\s+\w+/i, // JavaScript
    /jQuery|\$\(|\.on\(|\.modal|hidden\.bs\.modal/i, // jQuery code
    /Daily Forecast|3 Days Forecast|Weekly Forecast|About PMD|Navigation|Menu|Home|Contact/i, // Navigation
    /Weather Forecasting Centre|Flood Forecasting|Tropical Cyclone Warning Centre/i, // Section headers
    /IBF.*Pilot Project|Farmer Advisory|Seasonal Agro|Crop Reports/i, // Other sections
    /^[A-Z]{2,10}$/, // Acronyms only (like "LPA", "ASNA")
    /^\s*$/, // Empty or whitespace only
  ];
  
  for (const pattern of excludePatterns) {
    if (pattern.test(text)) return false;
  }
  
  // Must contain weather-related keywords
  const weatherKeywords = /(?:torrential|heavy|severe|extreme|warning|alert|advisory|watch|storm|rain|snow|wind|flood|heat|cold|fog|dust|thunderstorm|hail|predicted|expected|forecast)/i;
  return weatherKeywords.test(text);
}

/**
 * Check if table is navigation/menu (not alert data)
 */
function isNavigationTable($table) {
  const text = $table.text().toLowerCase();
  return /menu|navigation|forecast|daily|weekly|about|contact|home/i.test(text) && 
         !/(?:warning|alert|advisory|storm|rain|flood)/i.test(text);
}

/**
 * Parse alert text and extract structured information
 */
function parseAlertText(text) {
  if (!isValidAlert(text)) return null;
  
  // Extract date/time patterns - improved to catch date ranges
  const datePatterns = [
    /(\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4})/i,
    /(?:from|until|till|to)\s+(\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+\d{4})?)/i,
    /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/,
  ];
  
  let date = null;
  let dateRange = null;
  
  // Try to extract date range (e.g., "from 29th February to 02nd March")
  const rangeMatch = text.match(/(?:from|between)\s+(\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)).*?(?:to|until|till)\s+(\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December))/i);
  if (rangeMatch) {
    dateRange = `${rangeMatch[1]} to ${rangeMatch[2]}`;
    date = rangeMatch[1]; // Use start date
  } else {
    // Try single date patterns
    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match) {
        date = match[1];
        break;
      }
    }
  }
  
  const timeMatch = text.match(/(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?)/i);
  const time = timeMatch ? timeMatch[1] : null;
  
  // Extract event type and severity
  const event = extractEventType(text);
  const severity = determineSeverity(text);
  const cities = extractCities(text);
  
  // Clean up description - remove extra whitespace
  const description = text.replace(/\s+/g, ' ').trim();
  
  return {
    sender: 'Pakistan Meteorological Department (PMD)',
    event: event,
    description: description.substring(0, 2000), // Longer limit for PMD alerts
    fullText: description,
    severity: severity,
    alertType: 'weather',
    cities: cities.length > 0 ? cities : ['Pakistan'],
    date: dateRange || date, // Prefer date range if available
    time: time,
    source: 'pmd'
  };
}

/**
 * Extract event type from alert text
 */
function extractEventType(text) {
  const lowerText = text.toLowerCase();
  
  if (/thunderstorm|storm/i.test(text)) return 'Thunderstorm Warning';
  if (/rain|rainfall|precipitation/i.test(text)) return 'Rainfall Alert';
  if (/flood|flooding/i.test(text)) return 'Flood Warning';
  if (/heat|temperature|hot/i.test(text)) return 'Heat Warning';
  if (/cold|freeze|frost/i.test(text)) return 'Cold Warning';
  if (/fog|visibility/i.test(text)) return 'Fog Advisory';
  if (/dust|dust storm/i.test(text)) return 'Dust Storm Warning';
  if (/wind|gale/i.test(text)) return 'Wind Warning';
  if (/cyclone|hurricane/i.test(text)) return 'Cyclone Warning';
  
  return 'Weather Alert';
}

/**
 * Determine severity from text
 */
function determineSeverity(text) {
  const lowerText = text.toLowerCase();
  
  if (/emergency|extreme|severe|critical|dangerous/i.test(lowerText)) {
    return 'hazardous';
  }
  if (/warning|alert|severe/i.test(lowerText)) {
    return 'critical';
  }
  if (/advisory|watch|caution/i.test(lowerText)) {
    return 'warning';
  }
  
  return 'warning';
}

/**
 * Extract mentioned cities from text
 */
function extractCities(text) {
  const pakistaniCities = [
    'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
    'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad', 'Sargodha',
    'Bahawalpur', 'Sukkur', 'Larkana', 'Sheikhupura', 'Rahim Yar Khan',
    'Gujrat', 'Kasur', 'Mardan', 'Mingora', 'Nawabshah', 'Chiniot', 'Kotri',
    'Khanpur', 'Hafizabad', 'Kohat', 'Jacobabad', 'Shikarpur', 'Muzaffarabad',
    'Gujranwala', 'Jhang', 'Sahiwal', 'Okara', 'Wah Cantonment', 'Dera Ghazi Khan',
    'Mirpur Khas', 'Chaman', 'Jhelum', 'Sadiqabad', 'Nawabshah', 'Chishtian',
    'Kot Addu', 'Dadu', 'Gojra', 'Muridke', 'Abbottabad', 'Bahawalnagar',
    'Pakpattan', 'Tando Adam', 'Khuzdar', 'Jaranwala', 'Ahmadpur East',
    'Vihari', 'New Mirpur', 'Kamalia', 'Kotri', 'Hassan Abdal', 'Nowshera',
    'Charsadda', 'Chakwal', 'Mianwali', 'Bhakkar', 'Kharian', 'Mian Channun',
    'Bhalwal', 'Zahir Pir', 'Dera Ismail Khan', 'Kandhkot', 'Umarkot'
  ];
  
  const mentioned = pakistaniCities.filter(city => 
    text.includes(city) || text.includes(city.toLowerCase())
  );
  
  return mentioned.length > 0 ? mentioned : ['Pakistan'];
}

/**
 * Calculate similarity between two strings (simple Jaccard similarity)
 */
function calculateSimilarity(str1, str2) {
  const words1 = new Set(str1.toLowerCase().split(/\s+/));
  const words2 = new Set(str2.toLowerCase().split(/\s+/));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  return intersection.size / union.size;
}

/**
 * Store PMD alerts in database
 */
export async function storePMDAlerts() {
  try {
    // Test database connection first
    try {
      await prisma.$connect();
    } catch (dbError) {
      // Database unavailable - return empty array (don't crash)
      if (process.env.NODE_ENV !== 'production') {
        console.warn('⚠️  Database unavailable, PMD alerts fetched but not stored');
      }
      return [];
    }
    
    const alerts = await fetchPMDAlerts();
    const storedAlerts = [];
    
    for (const alert of alerts) {
      // Store for each mentioned city
      for (const city of alert.cities) {
        try {
          // Check if alert already exists (by event + city + first part of description)
          const descriptionStart = alert.description.substring(0, 150);
          const existing = await prisma.alert.findFirst({
            where: {
              city: city,
              source: 'pmd',
              event: alert.event,
              OR: [
                { description: { contains: descriptionStart } },
                { message: { contains: descriptionStart } }
              ]
            }
          });
          
          if (existing) {
            // Update if alert text changed
            if (existing.description !== alert.description) {
              await prisma.alert.update({
                where: { id: existing.id },
                data: {
                  description: alert.description,
                  message: alert.description.substring(0, 500),
                  acknowledged: false // Reset if updated
                }
              });
              storedAlerts.push(existing);
            }
            continue;
          }
          
          // Create new alert
          const created = await prisma.alert.create({
            data: {
              city: city,
              alertType: alert.alertType || 'weather',
              severity: alert.severity,
              message: alert.description.substring(0, 500),
              source: 'pmd',
              alertId: `pmd_${alert.event}_${Date.now()}`,
              sender: alert.sender,
              event: alert.event,
              description: alert.description,
              timestamp: new Date()
            }
          });
          
          storedAlerts.push(created);
        } catch (error) {
          // Don't log database errors if DB is unavailable (already handled above)
          if (!error.message?.includes("Can't reach database")) {
            console.error(`Error storing PMD alert for ${city}:`, error.message);
          }
        }
      }
    }
    
    return storedAlerts;
  } catch (error) {
    // If it's a database error, return empty (don't crash)
    if (error.message?.includes("Can't reach database")) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('⚠️  Database unavailable, PMD alerts not stored');
      }
      return [];
    }
    console.error('Error storing PMD alerts:', error);
    throw error;
  }
}
