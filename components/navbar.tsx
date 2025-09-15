'use client'

import { Link } from '@/navigation'
import { usePathname } from 'next/navigation'
import { useSession } from '@/hooks/useSession'
import { useTranslation } from '@/hooks/useTranslation'
import { SimpleLanguageSwitcher } from '@/components/simple-language-switcher'
import { ThemeSwitcher } from '@/components/theme-switcher'
import { useState } from 'react'
import { 
  BarChart3, 
  FileText, 
  Wallet, 
  Settings, 
  ArrowLeftRight,
  User,
  LogOut,
  Menu,
  X
} from 'lucide-react'

const navigationItems = [
  {
    name: 'Markets',
    href: '/app/markets',
    icon: BarChart3,
  },
  {
    name: 'Orders',
    href: '/app/orders', 
    icon: FileText,
  },
  {
    name: 'Portfolio',
    href: '/app/portfolio',
    icon: Wallet,
  },
  {
    name: 'Transfers',
    href: '/app/transfers',
    icon: ArrowLeftRight,
  },
  {
    name: 'Settings',
    href: '/app/settings',
    icon: Settings,
  },
]

export function Navbar() {
  const pathname = usePathname()
  const { data: session, isLoading } = useSession()
  const { t } = useTranslation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false)

  const handleSignOut = () => {
    // Clear session from localStorage
    localStorage.removeItem('session')
    // Redirect to auth page
    window.location.href = '/auth'
  }

  return (
    <nav className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/app/markets" className="flex items-center">
              <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-wider font-orbitron">
                SUBEX
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                const Icon = item.icon
                
                return (
                  <Link
                    key={item.name}
                    href={item.href as any}
                    onClick={() => {
                      console.log('Navbar link clicked:', item.name, item.href)
                    }}
                    className={`px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-2 transition-all duration-200 ${
                      isActive
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{t(item.name)}</span>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* User Menu */}
          <div className="hidden md:block">
            <div className="ml-4 flex items-center md:ml-6 space-x-3">
         
              {isLoading ? (
                <div className="animate-pulse bg-gray-300 dark:bg-slate-700 h-8 w-8 rounded-full"></div>
              ) : session ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center space-x-3 text-sm rounded-full text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 p-2 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200"
                  >
                    <User className="h-6 w-6 text-gray-600 dark:text-gray-400" />
                    <span className="hidden lg:block text-gray-600 dark:text-gray-300">
                      {session.user?.email || session.user?.name}
                    </span>
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-slate-700">
                      <div className="px-4 py-2 text-sm text-gray-900 dark:text-gray-300 border-b border-gray-200 dark:border-slate-700">
                        <div className="font-medium">{session.user?.name || 'User'}</div>
                        <div className="text-gray-500 dark:text-gray-400 text-xs">{session.user?.email}</div>
                      </div>
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-sm text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 flex items-center space-x-2"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{t('Sign Out')}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/auth"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  {t('Sign In')}
                </Link>
              )}
                {/* Language Switcher */}
              <SimpleLanguageSwitcher />
              
              {/* Theme Switcher */}
              <ThemeSwitcher />
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-purple-500"
            >
              {isMobileMenuOpen ? (
                <X className="block h-6 w-6" />
              ) : (
                <Menu className="block h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700">
            {navigationItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
              const Icon = item.icon
              
              return (
                <Link
                  key={item.name}
                  href={item.href as any}
                  onClick={() => {
                    console.log('Mobile navbar link clicked:', item.name, item.href)
                    setIsMobileMenuOpen(false)
                  }}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{t(item.name)}</span>
                </Link>
              )
            })}
            
            {/* Mobile User Menu */}
            <div className="border-t border-gray-200 dark:border-slate-700 pt-4 mt-4">
              {/* Mobile Language Switcher */}
              <div className="px-3 py-2 mb-2">
                <SimpleLanguageSwitcher />
              </div>
              
              {/* Mobile Theme Switcher */}
              <div className="px-3 py-2 mb-2">
                <ThemeSwitcher />
              </div>
              
              {session ? (
                <div className="space-y-2">
                  <div className="px-3 py-2 text-sm text-gray-600 dark:text-slate-300">
                    <div className="font-medium">{session.user?.name || 'User'}</div>
                    <div className="text-gray-500 dark:text-slate-400 text-xs">{session.user?.email}</div>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left flex items-center space-x-3 px-3 py-2 text-base font-medium text-gray-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-md transition-all duration-200"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>{t('Sign Out')}</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 text-base font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-md text-center"
                >
                  {t('Sign In')}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}