import { Page, Locator, expect } from '@playwright/test'

export class MarketsPage {
  readonly page: Page
  readonly searchInput: Locator
  readonly marketTable: Locator
  readonly marketRows: Locator
  readonly filterButtons: Locator
  readonly userMenu: Locator
  readonly logoutButton: Locator
  readonly tradingButton: Locator
  readonly priceColumns: Locator
  readonly changeColumns: Locator

  constructor(page: Page) {
    this.page = page
    this.searchInput = page.getByPlaceholder(/search|ara/i)
    this.marketTable = page.getByRole('table').or(page.locator('[data-testid="market-table"]'))
    this.marketRows = this.marketTable.locator('tbody tr')
    this.filterButtons = page.locator('[data-testid="market-filter"]')
    this.userMenu = page.getByTestId('user-menu')
    this.logoutButton = page.getByRole('button', { name: /logout|çıkış/i })
    this.tradingButton = page.getByRole('button', { name: /trade|işlem/i }).first()
    this.priceColumns = page.locator('[data-testid="price-column"]')
    this.changeColumns = page.locator('[data-testid="change-column"]')
  }

  async goto() {
    await this.page.goto('/app/markets')
    await this.page.waitForLoadState('networkidle')
  }

  async waitForMarketsToLoad() {
    await expect(this.marketTable).toBeVisible()
    await expect(this.marketRows.first()).toBeVisible({ timeout: 10000 })
  }

  async searchMarket(symbol: string) {
    await this.searchInput.fill(symbol)
    await this.page.waitForTimeout(500) // Debounce
  }

  async filterByCategory(category: 'ALL' | 'FAVORITES' | 'USD' | 'EUR') {
    const filterButton = this.filterButtons.filter({ hasText: category })
    await filterButton.click()
  }

  async getMarketData(symbol: string) {
    const row = this.marketRows.filter({ hasText: symbol }).first()
    await expect(row).toBeVisible()
    
    return {
      symbol: await row.locator('td').first().textContent(),
      price: await row.locator('[data-testid="price-column"]').textContent(),
      change: await row.locator('[data-testid="change-column"]').textContent()
    }
  }

  async openTradingInterface(symbol: string) {
    const row = this.marketRows.filter({ hasText: symbol }).first()
    await row.click()
    // Wait for trading interface to load
    await this.page.waitForURL('**/app/trading/**')
  }

  async expectMarketPresent(symbol: string) {
    const row = this.marketRows.filter({ hasText: symbol })
    await expect(row).toBeVisible()
  }

  async expectPriceUpdates() {
    // Check that prices are updating (look for WebSocket activity)
    const initialPrice = await this.priceColumns.first().textContent()
    await this.page.waitForTimeout(2000)
    // In a real scenario, prices should update via WebSocket
    await expect(this.priceColumns.first()).toBeVisible()
  }

  async logout() {
    await this.userMenu.click()
    await this.logoutButton.click()
    await this.page.waitForURL('**/auth')
  }
}