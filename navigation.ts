import { createLocalizedPathnamesNavigation } from 'next-intl/navigation'

export const locales = ['en', 'tr'] as const
export const localePrefix = 'never' // No locale in URL

export const { Link, redirect, usePathname, useRouter } = createLocalizedPathnamesNavigation({
  locales,
  localePrefix,
  pathnames: {
    '/': '/',
    '/auth': '/auth',
    '/app': '/app',
    '/app/markets': '/app/markets',
    '/app/markets/[marketId]': '/app/markets/[marketId]',
    '/app/portfolio': '/app/portfolio',
    '/app/orders': '/app/orders',
    '/app/transfers': '/app/transfers',
    '/app/settings': '/app/settings'
  }
})