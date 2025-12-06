'use client';

interface DataStatusChipProps {
  status: 'live' | 'stale' | 'error';
}

export function DataStatusChip({ status }: DataStatusChipProps) {
  const config = {
    live: {
      label: 'Live Data',
      dotColor: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200',
    },
    stale: {
      label: 'Stale',
      dotColor: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      borderColor: 'border-yellow-200',
    },
    error: {
      label: 'Data Error',
      dotColor: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200',
    },
  };

  const { label, dotColor, bgColor, textColor, borderColor } = config[status];

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${bgColor} ${borderColor} ${textColor} text-xs font-semibold`}
    >
      <div className={`w-2 h-2 ${dotColor} rounded-full ${status === 'live' ? 'animate-pulse' : ''}`}></div>
      <span>{label}</span>
    </div>
  );
}

