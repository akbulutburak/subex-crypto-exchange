'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Languages } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

export function SimpleLanguageSwitcher() {
  const { locale, changeLocale, isLoaded } = useTranslation()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || !isLoaded) {
    return (
      <div className="flex items-center space-x-2">
        <Languages className="w-4 h-4 text-gray-500 dark:text-slate-400" />
        <div className="flex space-x-1">
          <div className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded text-sm text-purple-700 dark:text-purple-300">EN</div>
          <div className="px-3 py-1 bg-gray-200 dark:bg-slate-700 rounded text-sm text-gray-600 dark:text-gray-300">TR</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center space-x-2">
      <Languages className="w-4 h-4 text-gray-500 dark:text-slate-400" />
      <Button
        variant={locale === 'en' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => changeLocale('en')}
        className={`px-3 py-1 ${
          locale === 'en' 
            ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' 
            : 'text-gray-600 dark:text-gray-300 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/30'
        }`}
      >
        EN
      </Button>
      <Button
        variant={locale === 'tr' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => changeLocale('tr')}
        className={`px-3 py-1 ${
          locale === 'tr' 
            ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' 
            : 'text-gray-600 dark:text-gray-300 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/30'
        }`}
      >
        TR
      </Button>
    </div>
  )
}