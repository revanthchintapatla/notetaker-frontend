'use client'

import { Home, Plus, Settings } from 'lucide-react'
import Image from 'next/image'

interface SidebarProps {
  currentView: 'dashboard' | 'ingest-session' | 'admin'
  onNavigate: (view: 'dashboard' | 'ingest-session' | 'admin') => void
}

export default function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'ingest-session', label: 'Ingest Session', icon: Plus },
    { id: 'admin', label: 'Admin Panel', icon: Settings },
  ]

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <Image 
          src="/assets/BHG_logo.webp" 
          alt="BHG Logo" 
          width={150} 
          height={50}
          className="object-contain"
        />
        <p className="text-sm text-gray-600 mt-2">Healthcare Notetaker</p>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.id
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id as any)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded transition ${
                    isActive
                      ? 'bg-primary-light text-primary font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          AI-Powered Session Recording
        </p>
      </div>
    </div>
  )
}

