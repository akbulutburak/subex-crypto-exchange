'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Languages } from 'lucide-react'

export function AuthLanguageSwitcher() {
  const [mounted, setMounted] = useState(false)
  const [currentLocale, setCurrentLocale] = useState('en')

  useEffect(() => {
    setMounted(true)
    // Get current locale from cookie or default to 'en'
    const cookieLocale = document.cookie
      .split('; ')
      .find(row => row.startsWith('NEXT_LOCALE='))
      ?.split('=')[1] || 'en'
    setCurrentLocale(cookieLocale)
  }, [])

  if (!mounted) {
    return (
      <div className="flex items-center space-x-2">
        <Languages className="w-4 h-4 text-slate-400" />
        <div className="flex space-x-1">
          <div className="px-3 py-1 bg-slate-700 rounded text-sm">EN</div>
          <div className="px-3 py-1 bg-slate-700 rounded text-sm">TR</div>
        </div>
      </div>
    )
  }

  const switchLocale = (newLocale: string) => {
    // Set locale cookie
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=lax`
    setCurrentLocale(newLocale)
    
    // Reload page to apply new locale
    window.location.reload()
  }

  return (
    <div className="flex items-center space-x-2">
      <Languages className="w-4 h-4 text-slate-400" />
      <Button
        variant={currentLocale === 'en' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => switchLocale('en')}
        className="px-3 py-1"
      >
        EN
      </Button>
      <Button
        variant={currentLocale === 'tr' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => switchLocale('tr')}
        className="px-3 py-1"
      >
        TR
      </Button>
    </div>
  )
}