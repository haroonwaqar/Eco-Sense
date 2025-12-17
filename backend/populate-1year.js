import dotenv from 'dotenv';
import { runHistoricalPopulate } from './populate-historical.js';

dotenv.config();

// Thin wrapper that reuses the shared runner for a fixed 1-year range
runHistoricalPopulate({
  daysBack: 365,
  label: '1 Year Historical Data Population',
  showDuration: true,
  showRange: true
}).catch(() => process.exit(1));

