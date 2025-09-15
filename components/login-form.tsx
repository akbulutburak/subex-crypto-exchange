'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from '@/navigation'
import { useTranslation } from '@/hooks/useTranslation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CheckCircle, XCircle, Eye, EyeOff } from 'lucide-react'

interface PasswordRequirement {
  id: string
  text: string
  validator: (password: string) => boolean
}

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const { t } = useTranslation()
  
  useEffect(() => {
    setMounted(true)
  }, [])

  const passwordRequirements: PasswordRequirement[] = [
    {
      id: 'length',
      text: mounted ? t('At least 8 characters') : 'At least 8 characters',
      validator: (pwd) => pwd.length >= 8
    },
    {
      id: 'uppercase',
      text: mounted ? t('One uppercase letter (A-Z)') : 'One uppercase letter',
      validator: (pwd) => /[A-Z]/.test(pwd)
    },
    {
      id: 'lowercase',
      text: mounted ? t('One lowercase letter (a-z)') : 'One lowercase letter',
      validator: (pwd) => /[a-z]/.test(pwd)
    },
    {
      id: 'number',
      text: mounted ? t('One number (0-9)') : 'One number',
      validator: (pwd) => /\d/.test(pwd)
    },
    {
      id: 'special',
      text: mounted ? t('One special character (!@#$%^&*)') : 'One special character',
      validator: (pwd) => /[!@#$%^&*(),.?":{}|<>]/.test(pwd)
    }
  ]

  const loginSchema = z.object({
    email: z.string().email(mounted ? t('Please enter a valid email') : 'Invalid email'),
    password: z.string()
      .min(8, mounted ? t('Password must be at least 8 characters') : 'Password too short')
      .regex(/[A-Z]/, mounted ? t('One uppercase letter (A-Z)') : 'Need uppercase')
      .regex(/[a-z]/, mounted ? t('One lowercase letter (a-z)') : 'Need lowercase')
      .regex(/\d/, mounted ? t('One number (0-9)') : 'Need number')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, mounted ? t('One special character (!@#$%^&*)') : 'Need special character'),
  })

  type LoginFormData = z.infer<typeof loginSchema>
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    // Double-click protection
    if (isLoading) return
    
    try {
      setIsLoading(true)
      
      // 1. Login API call - Challenge requirement
      const loginUrl = `${process.env.NEXT_PUBLIC_API_BASE}/api/v1/login?email=${data.email}&password=${data.password}`
      const loginResponse = await fetch(loginUrl)
      const loginResult = await loginResponse.json()
      
      // JSON Server returns array, empty if login failed
      if (loginResult.length === 0) {
        setError('email', { message: mounted ? t('Invalid credentials') : 'Invalid credentials' })
        return
      }

      // Get the logged-in user from login result
      const loggedInUser = loginResult[0]
      const loggedInUserId = loggedInUser.id
      const loggedInSessionId = loggedInUser.sessionId

      // 2. Get the specific session for this user from me endpoint
      const meUrl = `${process.env.NEXT_PUBLIC_API_BASE}/api/v1/me?id=${loggedInSessionId}`
      const meResponse = await fetch(meUrl)
      const sessions = await meResponse.json()
      
      if (sessions.length === 0) {
        setError('email', { message: mounted ? t('Invalid credentials') : 'Session creation failed' })
        return
      }
      
      const session = sessions[0]
      const userId = session.userId
      
      // 3. Fetch user details - Challenge requirement  
      const userUrl = `${process.env.NEXT_PUBLIC_API_BASE}/api/v1/users/${userId}`
      const userResponse = await fetch(userUrl)
      const user = await userResponse.json()
      
      // Store session with user data
      const sessionData = {
        ...session,
        user: user
      }
      localStorage.setItem('session', JSON.stringify(sessionData))
      
      // Redirect to markets as per challenge requirement
      router.push('/app/markets')
      
    } catch (error) {
      console.error('Login error:', error)
      setError('email', { message: mounted ? t('Invalid credentials') : 'Login failed' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
      {/* Demo accounts info */}
      <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
        <h3 className="text-sm font-medium text-blue-300 mb-2">{mounted ? t('Demo Accounts') : 'Demo Accounts'}:</h3>
        <div className="space-y-1 text-xs text-gray-300">
          <div><strong>Alice:</strong> alice@demo.com / Alice123?</div>
          <div><strong>Bob:</strong> bob@demo.com / Bob123456?</div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-white">{mounted ? t('Email') : 'Email'}</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter demo email or your email"
            className="bg-slate-700/50 border-slate-600 text-white placeholder:text-gray-400"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-red-400 text-sm">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-white">{mounted ? t('Password') : 'Password'}</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="bg-slate-700/50 border-slate-600 text-white placeholder:text-gray-400 pr-12"
              {...register('password')}
              onChange={(e) => {
                setPassword(e.target.value)
                register('password').onChange(e)
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          
          {/* Password Requirements */}
          {password && (
            <div className="mt-4 p-4 bg-slate-700/30 rounded-xl">
              <p className="text-sm font-medium text-gray-300 mb-3">
                {mounted ? t('Password Requirements') : 'Password Requirements'}:
              </p>
              <div className="space-y-2">
                {passwordRequirements.map((req) => {
                  const isValid = req.validator(password)
                  return (
                    <div key={req.id} className="flex items-center space-x-2">
                      {isValid ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                      <span className={`text-sm ${isValid ? 'text-green-400' : 'text-gray-400'}`}>
                        {req.text}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          
          {errors.password && (
            <p className="text-red-400 text-sm">{errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (mounted ? t('Signing In...') : 'Signing In...') : (mounted ? t('Sign In') : 'Sign In')}
        </Button>
      </form>

      <div className="mt-6 p-4 bg-slate-700/30 rounded-xl">
        <p className="text-sm text-gray-300 mb-2">{mounted ? t('Demo Accounts') : 'Demo Accounts'}:</p>
        <p className="text-xs text-gray-400">alice@demo.com / Alice123?</p>
        <p className="text-xs text-gray-400">bob@demo.com / bob123</p>
      </div>
    </div>
  )
}