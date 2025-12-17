'use client';

import { CITIES, DEFAULT_CITY } from '@/lib/constants';

interface CitySelectorProps {
  value: string;
  onChange: (city: string) => void;
  label?: string;
  className?: string;
  id?: string;
}

/**
 * Reusable city selector component
 * Used across multiple pages to avoid duplication
 */
export function CitySelector({
  value,
  onChange,
  label = 'Select City',
  className = '',
  id = 'city-selector',
}: CitySelectorProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-2">
        {label}
      </label>
      <select
        id={id}
        value={value || DEFAULT_CITY}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A7E6A] focus:border-[#2A7E6A] bg-white"
        aria-label={label}
      >
        {CITIES.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </select>
    </div>
  );
}

