import React from 'react'

interface DataCardProps {
  title: string
  value: string
  icon: React.ReactNode
  color: string
  subtitle?: string
}

export function DataCard({ title, value, icon, color, subtitle }: DataCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        <div style={{ color }}>{icon}</div>
      </div>
      <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
      {subtitle && (
        <p className="text-sm text-gray-500">{subtitle}</p>
      )}
    </div>
  )
}

