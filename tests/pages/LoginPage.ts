import { Page, Locator, expect } from '@playwright/test'

export class LoginPage {
  readonly page: Page
  readonly emailInput: Locator
  readonly passwordInput: Locator
  readonly loginButton: Locator
  readonly errorMessage: Locator
  readonly loadingSpinner: Locator
  readonly languageSwitcher: Locator
  readonly themeSwitcher: Locator

  constructor(page: Page) {
    this.page = page
    this.emailInput = page.getByPlaceholder('Email', { exact: false })
    this.passwordInput = page.getByPlaceholder('Password', { exact: false })
    this.loginButton = page.getByRole('button', { name: /sign in|login|giriş/i })
    this.errorMessage = page.locator('[role="alert"]').or(page.locator('.text-red-500'))
    this.loadingSpinner = page.locator('.animate-spin')
    this.languageSwitcher = page.getByTestId('language-switcher')
    this.themeSwitcher = page.getByTestId('theme-switcher')
  }

  async goto() {
    await this.page.goto('/auth')
    await this.page.waitForLoadState('networkidle')
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.loginButton.click()
  }

  async waitForRedirect() {
    // Wait for redirect to markets page
    await this.page.waitForURL('**/app/markets', { timeout: 10000 })
  }

  async expectErrorMessage(message?: string) {
    await expect(this.errorMessage).toBeVisible()
    if (message) {
      await expect(this.errorMessage).toContainText(message)
    }
  }

  async expectLoadingState() {
    await expect(this.loadingSpinner).toBeVisible()
    await expect(this.loginButton).toBeDisabled()
  }

  async switchLanguage(language: 'EN' | 'TR') {
    await this.languageSwitcher.click()
    await this.page.getByText(language).click()
  }

  async toggleTheme() {
    await this.themeSwitcher.click()
  }
}