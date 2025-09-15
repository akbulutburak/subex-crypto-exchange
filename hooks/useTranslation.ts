'use client'

import { useState, useEffect } from 'react'

// Translation dictionaries
const translations = {
  en: {} as Record<string, string>,
  tr: {} as Record<string, string>
}

// Load translation files
const loadTranslations = async () => {
  if (Object.keys(translations.en).length === 0) {
    try {
      const [enData, trData] = await Promise.all([
        import('@/translations/en.json'),
        import('@/translations/tr.json')
      ])
      translations.en = enData.default
      translations.tr = trData.default
    } catch (error) {
      console.error('Failed to load translations:', error)
    }
  }
}

export function useTranslation() {
  const [locale, setLocale] = useState<'en' | 'tr'>('en')
  const [isLoaded, setIsLoaded] = useState(false)

  // Get locale from cookie
  useEffect(() => {
    const getLocaleFromCookie = () => {
      if (typeof document !== 'undefined') {
        const cookieLocale = document.cookie
          .split('; ')
          .find(row => row.startsWith('NEXT_LOCALE='))
          ?.split('=')[1] as 'en' | 'tr'
        
        return cookieLocale && ['en', 'tr'].includes(cookieLocale) ? cookieLocale : 'en'
      }
      return 'en'
    }

    const currentLocale = getLocaleFromCookie()
    setLocale(currentLocale)

    // Load translations
    loadTranslations().then(() => {
      setIsLoaded(true)
    })
  }, [])

  // Translation function
  const t = (key: string): string => {
    if (!isLoaded) return key
    
    const translation = translations[locale]?.[key]
    return translation || key
  }

  // Change locale function
  const changeLocale = (newLocale: 'en' | 'tr') => {
    // Set cookie
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=lax`
    setLocale(newLocale)
    
    // Reload page to apply changes
    window.location.reload()
  }

  return {
    t,
    locale,
    changeLocale,
    isLoaded
  }
}

// Export a simple hook for getting current locale only
export function useLocale() {
  const [locale, setLocale] = useState<'en' | 'tr'>('en')

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const cookieLocale = document.cookie
        .split('; ')
        .find(row => row.startsWith('NEXT_LOCALE='))
        ?.split('=')[1] as 'en' | 'tr'
      
      setLocale(cookieLocale && ['en', 'tr'].includes(cookieLocale) ? cookieLocale : 'en')
    }
  }, [])

  return locale
}