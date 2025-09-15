'use client'

import { AuthLanguageSwitcher } from './auth-language-switcher'
import { ThemeSwitcher } from './theme-switcher'
import { useTranslation } from '@/hooks/useTranslation'
import { Settings } from 'lucide-react'
import { useState } from 'react'

export function AuthSettingsSwitcher() {
  const [isOpen, setIsOpen] = useState(false)
  const { t } = useTranslation()

  return (
    <div className="relative">
      {/* Desktop: Always visible */}
      <div className="hidden md:flex items-center space-x-4">
        <ThemeSwitcher />
        <div className="w-px h-6 bg-slate-600"></div>
        <AuthLanguageSwitcher />
      </div>

      {/* Mobile: Collapsible */}
      <div className="md:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-md bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <Settings className="w-5 h-5 text-slate-400" />
        </button>

        {isOpen && (
          <div className="absolute right-0 top-12 bg-slate-800 border border-slate-700 rounded-lg p-4 shadow-lg z-50 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 block mb-2">{t('Theme')}</label>
                <ThemeSwitcher />
              </div>
              <div>
                <label className="text-sm text-slate-400 block mb-2">{t('Language')}</label>
                <AuthLanguageSwitcher />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}