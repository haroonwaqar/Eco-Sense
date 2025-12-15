/**
 * Normalize and validate a city name with a shared rule set.
 * Returns { valid: boolean, city: string, message?: string }
 */
export function normalizeCity(rawCity, defaultCity = 'Lahore') {
  const city = (rawCity || defaultCity).trim();
  if (!city || city.length === 0 || city.length > 100) {
    return {
      valid: false,
      city,
      message: 'Invalid city name. City must be between 1 and 100 characters.'
    };
  }
  return { valid: true, city };
}

/**
 * Parse a numeric input and ensure it falls within an expected range.
 * Returns { valid: boolean, value: number, message?: string }
 */
export function parseNumberInRange(rawValue, {
  defaultValue,
  min,
  max,
  name = 'value',
  message
}) {
  const parsed = rawValue === undefined || rawValue === null ? defaultValue : parseInt(rawValue, 10);
  const value = isNaN(parsed) ? defaultValue : parsed;
  const valid = typeof value === 'number' && !isNaN(value) && value >= min && value <= max;
  
  return {
    valid,
    value,
    message: valid ? undefined : (message || `Invalid ${name}. ${name} must be between ${min} and ${max}.`)
  };
}

/**
 * Validate an optional email string.
 */
export function validateEmail(rawEmail) {
  if (!rawEmail || typeof rawEmail !== 'string' || rawEmail.trim().length === 0) {
    return { valid: true, email: null };
  }
  const email = rawEmail.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return {
    valid: emailRegex.test(email),
    email,
    message: 'Invalid email format'
  };
}

/**
 * Validate an optional string with length bounds.
 */
export function validateOptionalString(rawValue, { min = 0, max = 5000, name = 'value' } = {}) {
  if (rawValue === undefined || rawValue === null || `${rawValue}`.trim().length === 0) {
    return { valid: true, value: null };
  }
  const value = `${rawValue}`.trim();
  const valid = value.length >= min && value.length <= max;
  return {
    valid,
    value,
    message: valid ? undefined : `${name} must be between ${min} and ${max} characters`
  };
}

