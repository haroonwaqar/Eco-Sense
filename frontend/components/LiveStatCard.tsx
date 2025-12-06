'use client';

import { Card, CardContent } from '@/components/ui/card';
import { ReactNode } from 'react';

interface LiveStatCardProps {
  title: string;
  value: string | number;
  status: 'safe' | 'moderate' | 'unhealthy' | 'hazardous';
  icon: ReactNode;
  subtitle?: string;
  pulse?: boolean;
}

const statusColors = {
  safe: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-700',
    iconBg: 'bg-green-100',
    dot: 'bg-green-500',
  },
  moderate: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-700',
    iconBg: 'bg-yellow-100',
    dot: 'bg-yellow-500',
  },
  unhealthy: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-700',
    iconBg: 'bg-orange-100',
    dot: 'bg-orange-500',
  },
  hazardous: {
    bg: 'bg-red-50',
    border: 'border-red-300',
    text: 'text-red-700',
    iconBg: 'bg-red-100',
    dot: 'bg-red-500',
  },
};

export function LiveStatCard({
  title,
  value,
  status,
  icon,
  subtitle,
  pulse = false,
}: LiveStatCardProps) {
  const colors = statusColors[status];

  return (
    <Card
      className={`${colors.bg} ${colors.border} border-2 shadow-md transition-all hover:shadow-lg ${
        pulse ? 'animate-pulse' : ''
      }`}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
          <div className={`p-2 ${colors.iconBg} rounded-lg`}>{icon}</div>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <div className={`text-4xl font-bold ${colors.text}`}>{value}</div>
          <div className={`w-3 h-3 ${colors.dot} rounded-full`}></div>
        </div>
        {subtitle && (
          <p className={`text-xs font-medium ${colors.text} mt-1`}>{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

