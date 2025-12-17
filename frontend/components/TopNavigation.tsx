'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Leaf, Home, AlertTriangle, BarChart3, MessageSquare, PhoneCall, User } from 'lucide-react';

export function TopNavigation() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Dashboard', icon: Home },
    { href: '/chat', label: 'Chat', icon: MessageSquare },
    { href: '/alerts', label: 'Alerts', icon: AlertTriangle },
    { href: '/emergency', label: 'Emergency', icon: PhoneCall },
    { href: '/history', label: 'History', icon: BarChart3 },
    { href: '/feedback', label: 'Feedback', icon: User },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <div className="p-2 bg-[#2A7E6A] rounded-lg">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="text-[#2A7E6A]">EcoSense</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-medium ${
                    active
                      ? 'bg-[#2A7E6A] text-white shadow-md'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Profile Icon */}
          <div className="p-2 rounded-full hover:bg-gray-100 transition cursor-pointer">
            <User className="w-5 h-5 text-gray-700" />
          </div>
        </div>
      </div>
    </nav>
  );
}

