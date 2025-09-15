import { test, expect } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { MarketsPage } from '../pages/MarketsPage'

test.describe('Authentication Flow', () => {
  let loginPage: LoginPage
  let marketsPage: MarketsPage

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page)
    marketsPage = new MarketsPage(page)
  })

  test('successful login redirects to markets page', async ({ page }) => {
    // Navigate to login page
    await loginPage.goto()

    // Verify login page loads
    await expect(page).toHaveTitle(/SubEx|Crypto Exchange/i)
    await expect(loginPage.emailInput).toBeVisible()
    await expect(loginPage.passwordInput).toBeVisible()
    await expect(loginPage.loginButton).toBeVisible()

    // Perform login with valid credentials from db.json
    await loginPage.login('alice@demo.com', 'Alice123?')

    // Expect loading state during authentication
    await loginPage.expectLoadingState()

    // Verify redirect to markets page
    await loginPage.waitForRedirect()
    await expect(page).toHaveURL(/\/app\/markets/)

    // Verify markets page functionality
    await marketsPage.waitForMarketsToLoad()
    await expect(marketsPage.marketTable).toBeVisible()
    await expect(marketsPage.marketRows.first()).toBeVisible()

    // Verify user is authenticated (check for user menu)
    await expect(marketsPage.userMenu).toBeVisible()
  })

  test('invalid credentials show error message', async ({ page }) => {
    await loginPage.goto()

    // Attempt login with invalid credentials
    await loginPage.login('invalid@email.com', 'wrongpassword')

    // Verify error message appears
    await loginPage.expectErrorMessage()
    
    // Verify we stay on login page
    await expect(page).toHaveURL(/\/auth/)
    await expect(loginPage.emailInput).toBeVisible()
  })

  test('empty form submission shows validation errors', async ({ page }) => {
    await loginPage.goto()

    // Click login without filling form
    await loginPage.loginButton.click()

    // Verify validation errors
    await expect(loginPage.emailInput).toHaveAttribute('aria-invalid', 'true')
    await expect(loginPage.passwordInput).toHaveAttribute('aria-invalid', 'true')
    
    // Verify we stay on login page
    await expect(page).toHaveURL(/\/auth/)
  })

  test('language switching works correctly', async ({ page }) => {
    await loginPage.goto()

    // Test language switching
    await loginPage.switchLanguage('TR')
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
    
    await loginPage.switchLanguage('EN')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('theme switching persists across pages', async ({ page }) => {
    await loginPage.goto()

    // Switch to dark theme
    await loginPage.toggleTheme()
    await expect(page.locator('html')).toHaveClass(/dark/)

    // Login and verify theme persists
    await loginPage.login('alice@demo.com', 'Alice123?')
    await loginPage.waitForRedirect()
    
    // Verify dark theme persists on markets page
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('logout functionality works correctly', async ({ page }) => {
    // Login first
    await loginPage.goto()
    await loginPage.login('alice@demo.com', 'Alice123?')
    await loginPage.waitForRedirect()
    await marketsPage.waitForMarketsToLoad()

    // Perform logout
    await marketsPage.logout()

    // Verify redirect to auth page
    await expect(page).toHaveURL(/\/auth/)
    await expect(loginPage.emailInput).toBeVisible()
  })

  test('authenticated user can access markets and search', async ({ page }) => {
    // Login
    await loginPage.goto()
    await loginPage.login('alice@demo.com', 'Alice123?')
    await loginPage.waitForRedirect()
    await marketsPage.waitForMarketsToLoad()

    // Test search functionality
    await marketsPage.searchMarket('BTC')
    await marketsPage.expectMarketPresent('BTC/USD')

    // Test filtering
    await marketsPage.filterByCategory('USD')
    await expect(marketsPage.marketRows.first()).toBeVisible()

    // Test market data loading
    const btcData = await marketsPage.getMarketData('BTC/USD')
    expect(btcData.symbol).toContain('BTC')
    expect(btcData.price).toMatch(/\$[\d,]+\.?\d*/)
  })

  test('direct access to protected route redirects to auth', async ({ page }) => {
    // Try to access markets directly without authentication
    await page.goto('/app/markets')
    
    // Should redirect to auth page
    await expect(page).toHaveURL(/\/auth/)
    await expect(loginPage.emailInput).toBeVisible()
  })
})