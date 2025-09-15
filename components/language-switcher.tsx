'use client'

import { useRouter, usePathname } from '@/navigation'
import { useLocale } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Languages } from 'lucide-react'
import { useState, useEffect } from 'react'

export function LanguageSwitcher() {
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()

  useEffect(() => {
    setMounted(true)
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

  const switchLocale = async (newLocale: string) => {
    // Set locale cookie for persistence
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=lax`
    
    // Use router to navigate and trigger locale change without full page reload
    router.refresh()
    
    // If that doesn't work, fallback to page reload
    setTimeout(() => {
      if (locale === newLocale) return // Already changed
      window.location.reload()
    }, 100)
  }

  return (
    <div className="flex items-center space-x-2">
      <Languages className="w-4 h-4 text-slate-400" />
      <Button
        variant={locale === 'en' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => switchLocale('en')}
        className="px-3 py-1"
      >
        EN
      </Button>
      <Button
        variant={locale === 'tr' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => switchLocale('tr')}
        className="px-3 py-1"
      >
        TR
      </Button>
    </div>
  )
}