'use client'

import { LoginForm } from '@/components/login-form'
import { AuthSettingsSwitcher } from '@/components/auth-settings-switcher'
import { useTranslation } from '@/hooks/useTranslation'
import { useState, useEffect } from 'react'

export default function AuthPage() {
  const [mounted, setMounted] = useState(false)
  const { t } = useTranslation()

  useEffect(() => {
    setMounted(true)
  }, [])
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute top-4 right-4 z-50">
        <AuthSettingsSwitcher />
      </div>
      
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4 bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent">
            {mounted ? t('Welcome Back') : 'Welcome Back'}
          </h1>
          <p className="text-gray-400 text-lg">
            {mounted ? t('Sign in to your Subex account') : 'Sign in to your Subex account'}
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}