import createMiddleware from 'next-intl/middleware';
import { localePrefix, locales } from './navigation';
import { NextRequest } from 'next/server';
 
export default function middleware(request: NextRequest) {
  // Skip middleware for homepage and auth - handle them directly in their layouts
  if (request.nextUrl.pathname === '/' || request.nextUrl.pathname === '/auth') {
    return;
  }
  
  // Apply next-intl middleware for other routes
  return createMiddleware({
    locales,
    defaultLocale: 'en',
    localePrefix,
    localeDetection: true
  })(request);
}

export const config = {
  // Skip homepage, auth, and app routes - only match other routes
  matcher: [
    '/((?!api|_next|favicon.ico|app|auth).*)',
  ],
};