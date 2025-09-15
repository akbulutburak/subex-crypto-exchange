'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Moon, 
  Sun, 
  Globe, 
  Bell, 
  Shield, 
  User, 
  Mail,
  Phone,
  Eye,
  EyeOff,
  Save,
  Check,
  Languages
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useTranslation } from '@/hooks/useTranslation'

interface UserSettings {
  id: number
  userId: number
  notifications: {
    email: boolean
    push: boolean
    trading: boolean
    news: boolean
  }
  privacy: {
    showBalance: boolean
    showPortfolio: boolean
    profilePublic: boolean
  }
  security: {
    twoFactorEnabled: boolean
    emailVerified: boolean
    phoneVerified: boolean
  }
}

interface UserProfile {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string
  country: string
  createdAt: string
}

export default function SettingsPage() {
  const { t } = useTranslation()
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState<'general' | 'profile' | 'security' | 'notifications'>('general')

  // Profile edit states
  const [editMode, setEditMode] = useState(false)
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({})

  // Password change states
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  })

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        // Mock settings data
        const mockSettings: UserSettings = {
          id: 1,
          userId: 1,
          notifications: {
            email: true,
            push: true,
            trading: true,
            news: false
          },
          privacy: {
            showBalance: true,
            showPortfolio: true,
            profilePublic: false
          },
          security: {
            twoFactorEnabled: false,
            emailVerified: true,
            phoneVerified: false
          }
        }

        const mockProfile: UserProfile = {
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '+1234567890',
          country: 'United States',
          createdAt: '2024-01-15T10:30:00Z'
        }

        setSettings(mockSettings)
        setProfile(mockProfile)
        setEditedProfile(mockProfile)
      } catch (error) {
        console.error('Failed to fetch settings:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [])

  const handleSettingChange = (section: keyof UserSettings, key: string, value: any) => {
    if (!settings) return

    setSettings(prev => {
      if (!prev) return prev
      
      if (typeof prev[section] === 'object' && prev[section] !== null) {
        return {
          ...prev,
          [section]: {
            ...prev[section] as object,
            [key]: value
          }
        }
      } else {
        return {
          ...prev,
          [section]: value
        }
      }
    })
  }

  const saveSettings = async () => {
    setSaving(true)
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Failed to save settings:', error)
    } finally {
      setSaving(false)
    }
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setProfile(prev => ({ ...prev!, ...editedProfile }))
      setEditMode(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Failed to save profile:', error)
    } finally {
      setSaving(false)
    }
  }

  const changePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      alert('New passwords do not match')
      return
    }

    setSaving(true)
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setPasswords({ current: '', new: '', confirm: '' })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Failed to change password:', error)
    } finally {
      setSaving(false)
    }
  }

  const getLanguageName = (code: string) => {
    const languages: Record<string, string> = {
      'en': 'English',
      'tr': 'Türkçe'
    }
    return languages[code] || code
  }

  const getCountryFlag = (country: string) => {
    const flags: Record<string, string> = {
      'United States': '🇺🇸',
      'Turkey': '🇹🇷',
      'United Kingdom': '🇬🇧',
      'Germany': '🇩🇪',
      'France': '🇫🇷'
    }
    return flags[country] || '🌍'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 flex items-center justify-center transition-colors duration-200">
        <div className="text-gray-900 dark:text-white text-xl">{t('Loading...')}</div>
      </div>
    )
  }

  if (!settings || !profile) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 flex items-center justify-center transition-colors duration-200">
        <div className="text-gray-900 dark:text-white text-xl">{t('Failed to load settings')}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">{t('Settings')}</h1>
            <p className="text-gray-500 dark:text-gray-400">{t('Manage your account preferences')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-2xl p-6">
              <nav className="space-y-2">
                {[
                  { id: 'general', label: t('General'), icon: Globe },
                  { id: 'profile', label: t('Profile'), icon: User },
                  { id: 'security', label: t('Security'), icon: Shield },
                  { id: 'notifications', label: t('Notifications'), icon: Bell }
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id as any)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition ${
                      activeTab === id
                        ? 'bg-purple-600 text-white'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-2xl p-8">
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold mb-6">{t('General Settings')}</h2>
                  </div>

                  {/* Privacy Settings */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">{t('Privacy')}</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>{t('Show Balance')}</Label>
                          <p className="text-gray-500 dark:text-slate-400 text-sm">{t('Display your portfolio balance')}</p>
                        </div>
                        <Switch
                          checked={settings.privacy.showBalance}
                          onCheckedChange={(checked: boolean) => handleSettingChange('privacy', 'showBalance', checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label>{t('Show Portfolio')}</Label>
                          <p className="text-gray-500 dark:text-slate-400 text-sm">{t('Display your asset holdings')}</p>
                        </div>
                        <Switch
                          checked={settings.privacy.showPortfolio}
                          onCheckedChange={(checked: boolean) => handleSettingChange('privacy', 'showPortfolio', checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label>{t('Public Profile')}</Label>
                          <p className="text-gray-500 dark:text-slate-400 text-sm">{t('Make your profile visible to others')}</p>
                        </div>
                        <Switch
                          checked={settings.privacy.profilePublic}
                          onCheckedChange={(checked: boolean) => handleSettingChange('privacy', 'profilePublic', checked)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Profile Settings */}
              {activeTab === 'profile' && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">{t('Profile Information')}</h2>
                    <Button
                      onClick={() => setEditMode(!editMode)}
                      variant="outline"
                      size="sm"
                    >
                      {editMode ? t('Cancel') : t('Edit Profile')}
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="firstName">{t('First Name')}</Label>
                      <Input
                        id="firstName"
                        value={editMode ? editedProfile.firstName || '' : profile.firstName}
                        onChange={(e) => setEditedProfile(prev => ({ ...prev, firstName: e.target.value }))}
                        disabled={!editMode}
                        className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600"
                      />
                    </div>

                    <div>
                      <Label htmlFor="lastName">{t('Last Name')}</Label>
                      <Input
                        id="lastName"
                        value={editMode ? editedProfile.lastName || '' : profile.lastName}
                        onChange={(e) => setEditedProfile(prev => ({ ...prev, lastName: e.target.value }))}
                        disabled={!editMode}
                        className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">{t('Email')}</Label>
                      <div className="relative">
                        <Input
                          id="email"
                          type="email"
                          value={editMode ? editedProfile.email || '' : profile.email}
                          onChange={(e) => setEditedProfile(prev => ({ ...prev, email: e.target.value }))}
                          disabled={!editMode}
                          className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 pr-10"
                        />
                        <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="phone">{t('Phone')}</Label>
                      <div className="relative">
                        <Input
                          id="phone"
                          value={editMode ? editedProfile.phone || '' : profile.phone || ''}
                          onChange={(e) => setEditedProfile(prev => ({ ...prev, phone: e.target.value }))}
                          disabled={!editMode}
                          className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 pr-10"
                        />
                        <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-slate-400" />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="country">{t('Country')}</Label>
                      <div className="relative">
                        <select
                          id="country"
                          value={editMode ? editedProfile.country || '' : profile.country}
                          onChange={(e) => setEditedProfile(prev => ({ ...prev, country: e.target.value }))}
                          disabled={!editMode}
                          className="w-full mt-2 bg-gray-100 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white pr-10"
                        >
                          <option value="United States">🇺🇸 United States</option>
                          <option value="Turkey">🇹🇷 Turkey</option>
                          <option value="United Kingdom">🇬🇧 United Kingdom</option>
                          <option value="Germany">🇩🇪 Germany</option>
                          <option value="France">🇫🇷 France</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {editMode && (
                    <div className="flex space-x-4">
                      <Button onClick={saveProfile} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                        {saving ? t('Saving...') : t('Save Changes')}
                      </Button>
                      <Button onClick={() => setEditMode(false)} variant="outline">
                        {t('Cancel')}
                      </Button>
                    </div>
                  )}

                  {/* Member Since */}
                  <div className="bg-gray-100 dark:bg-slate-700/30 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold mb-2">{t('Member Since')}</h3>
                        <p className="text-gray-500 dark:text-slate-400">
                          {new Date(profile.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                      <div className="text-3xl">
                        {getCountryFlag(profile.country)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold mb-6">{t('Security Settings')}</h2>
                  </div>

                  {/* Two-Factor Authentication */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-lg font-semibold">{t('Two-Factor Authentication')}</Label>
                        <p className="text-slate-400 text-sm">{t('Add an extra layer of security to your account')}</p>
                      </div>
                      <Switch
                        checked={settings.security.twoFactorEnabled}
                        onCheckedChange={(checked: boolean) => handleSettingChange('security', 'twoFactorEnabled', checked)}
                      />
                    </div>
                  </div>

                  {/* Verification Status */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">{t('Verification Status')}</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-slate-700/30 rounded-xl">
                        <div className="flex items-center space-x-3">
                          <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          <div>
                            <p className="font-medium">{t('Email Verification')}</p>
                            <p className="text-sm text-gray-500 dark:text-slate-400">{profile.email}</p>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          settings.security.emailVerified
                            ? 'bg-blue-100 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400'
                            : 'bg-yellow-100 dark:bg-yellow-400/10 text-yellow-600 dark:text-yellow-400'
                        }`}>
                          {settings.security.emailVerified ? t('Verified') : t('Pending')}
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-slate-700/30 rounded-xl">
                        <div className="flex items-center space-x-3">
                          <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          <div>
                            <p className="font-medium">{t('Phone Verification')}</p>
                            <p className="text-sm text-gray-500 dark:text-slate-400">{profile.phone || t('Not provided')}</p>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          settings.security.phoneVerified
                            ? 'bg-blue-100 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400'
                            : 'bg-red-100 dark:bg-red-400/10 text-red-600 dark:text-red-400'
                        }`}>
                          {settings.security.phoneVerified ? t('Verified') : t('Not Verified')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Change Password */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">{t('Change Password')}</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="currentPassword">{t('Current Password')}</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showPasswords.current ? 'text' : 'password'}
                            value={passwords.current}
                            onChange={(e) => setPasswords(prev => ({ ...prev, current: e.target.value }))}
                            className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 pr-10"
                          />
                          <button
                            onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-slate-400"
                          >
                            {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="newPassword">{t('New Password')}</Label>
                        <div className="relative">
                          <Input
                            id="newPassword"
                            type={showPasswords.new ? 'text' : 'password'}
                            value={passwords.new}
                            onChange={(e) => setPasswords(prev => ({ ...prev, new: e.target.value }))}
                            className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 pr-10"
                          />
                          <button
                            onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-slate-400"
                          >
                            {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="confirmPassword">{t('Confirm New Password')}</Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={passwords.confirm}
                            onChange={(e) => setPasswords(prev => ({ ...prev, confirm: e.target.value }))}
                            className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 pr-10"
                          />
                          <button
                            onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-slate-400"
                          >
                            {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <Button
                        onClick={changePassword}
                        disabled={!passwords.current || !passwords.new || !passwords.confirm || saving}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {saving ? t('Changing...') : t('Change Password')}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications Settings */}
              {activeTab === 'notifications' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold mb-6">{t('Notification Preferences')}</h2>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-lg font-semibold">{t('Email Notifications')}</Label>
                        <p className="text-gray-500 dark:text-slate-400 text-sm">{t('Receive notifications via email')}</p>
                      </div>
                      <Switch
                        checked={settings.notifications.email}
                        onCheckedChange={(checked: boolean) => handleSettingChange('notifications', 'email', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-lg font-semibold">{t('Push Notifications')}</Label>
                        <p className="text-gray-500 dark:text-slate-400 text-sm">{t('Receive push notifications in browser')}</p>
                      </div>
                      <Switch
                        checked={settings.notifications.push}
                        onCheckedChange={(checked: boolean) => handleSettingChange('notifications', 'push', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-lg font-semibold">{t('Trading Alerts')}</Label>
                        <p className="text-gray-500 dark:text-slate-400 text-sm">{t('Get notified about order executions and market changes')}</p>
                      </div>
                      <Switch
                        checked={settings.notifications.trading}
                        onCheckedChange={(checked: boolean) => handleSettingChange('notifications', 'trading', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-lg font-semibold">{t('News & Updates')}</Label>
                        <p className="text-gray-500 dark:text-slate-400 text-sm">{t('Receive news and platform updates')}</p>
                      </div>
                      <Switch
                        checked={settings.notifications.news}
                        onCheckedChange={(checked: boolean) => handleSettingChange('notifications', 'news', checked)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <div className="flex items-center space-x-4 pt-8 border-t border-gray-200 dark:border-slate-700">
                <Button
                  onClick={saveSettings}
                  disabled={saving}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {saving ? (
                    t('Saving...')
                  ) : saved ? (
                    <div className="flex items-center space-x-2">
                      <Check className="w-4 h-4" />
                      <span>{t('Saved!')}</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Save className="w-4 h-4" />
                      <span>{t('Save Settings')}</span>
                    </div>
                  )}
                </Button>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  {t('Changes will be applied immediately')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}