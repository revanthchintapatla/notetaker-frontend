'use client'

import Image from 'next/image'

export default function Header() {
  return (
    <header className="w-full bg-white border-b border-gray-200 h-16 flex items-center fixed top-0 left-0 z-10">
      {/* Logo Section - Left side (within sidebar width) */}
      <div className="w-64 flex items-center px-6 border-r border-gray-200 h-full">
        <Image 
          src="/assets/BHG_logo.webp" 
          alt="BHG Logo" 
          width={150} 
          height={50}
          className="object-contain h-10 w-auto"
          priority
        />
      </div>
      
      {/* Healthcare Notetaker - Right side (main content area) */}
      <div className="flex-1 flex items-center justify-center h-full">
        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Healthcare Notetaker</h1>
      </div>
    </header>
  )
}

