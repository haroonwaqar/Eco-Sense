import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Eco Sense - Environmental Monitoring',
  description: 'Real-time environmental monitoring and analytics platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

