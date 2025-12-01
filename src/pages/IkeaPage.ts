import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * IKEA Page Object Model
 * Represents common IKEA page elements and interactions
 */
export class IkeaPage extends BasePage {
  // Header elements
  readonly header: Locator;
  readonly logo: Locator;
  readonly searchButton: Locator;
  readonly profileButton: Locator;
  readonly shoppingBagButton: Locator;
  readonly favoritesButton: Locator;
  readonly navigationMenu: Locator;
  
  // Cookie consent
  readonly cookieBanner: Locator;
  readonly acceptCookiesButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // Header locators - using multiple strategies for resilience
    this.header = page.locator('header').first();
    this.logo = page.locator('[data-testid="header-logo"], header a[href*="/"] img, .hnf-header__logo').first();
    this.searchButton = page.locator('[data-testid="search-button"], button[aria-label*="Search"], .hnf-search').first();
    this.profileButton = page.locator('[data-testid="user-menu-button"], button[aria-label*="profile"], .hnf-profile').first();
    this.shoppingBagButton = page.locator('[data-testid="shopping-bag"], button[aria-label*="Shopping"], .hnf-cart').first();
    this.favoritesButton = page.locator('[data-testid="favorites-button"], button[aria-label*="favorites"], .hnf-favorites').first();
    this.navigationMenu = page.locator('nav, [role="navigation"]').first();
    
    // Cookie consent locators
    this.cookieBanner = page.locator('#onetrust-banner-sdk, [data-testid="cookie-banner"]');
    this.acceptCookiesButton = page.locator('#onetrust-accept-btn-handler, button:has-text("Accept")').first();
  }

  /**
   * Navigate to a specific IKEA page
   */
  async navigateTo(path: string): Promise<void> {
    const url = path.startsWith('http') ? path : `https://www.ikea.com${path}`;
    await this.goto(url);
  }

  /**
   * Handle cookie consent banner if present
   */
  async handleCookieConsent(): Promise<void> {
    try {
      if (await this.cookieBanner.isVisible({ timeout: 3000 })) {
        await this.acceptCookiesButton.click({ timeout: 3000 });
        await this.cookieBanner.waitFor({ state: 'hidden', timeout: 5000 });
      }
    } catch {
      // Cookie banner not present or already accepted
    }
  }

  /**
   * Check if the header is visible
   */
  async isHeaderVisible(): Promise<boolean> {
    return this.isVisible(this.header);
  }

  /**
   * Check if the logo is visible
   */
  async isLogoVisible(): Promise<boolean> {
    return this.isVisible(this.logo);
  }

  /**
   * Check if the search functionality is visible
   */
  async isSearchVisible(): Promise<boolean> {
    return this.isVisible(this.searchButton);
  }

  /**
   * Check if navigation menu is visible
   */
  async isNavigationVisible(): Promise<boolean> {
    return this.isVisible(this.navigationMenu);
  }

  /**
   * Get all header elements visibility status
   */
  async getHeaderElementsStatus(): Promise<{
    header: boolean;
    logo: boolean;
    search: boolean;
    navigation: boolean;
  }> {
    const [header, logo, search, navigation] = await Promise.all([
      this.isHeaderVisible(),
      this.isLogoVisible(),
      this.isSearchVisible(),
      this.isNavigationVisible(),
    ]);

    return { header, logo, search, navigation };
  }

  /**
   * Verify core header elements are visible
   */
  async verifyHeaderElements(): Promise<void> {
    await expect(this.header).toBeVisible({ timeout: 10000 });
    // Logo should be visible (may be img or svg)
    const logoVisible = await this.isLogoVisible();
    expect(logoVisible).toBeTruthy();
  }
}
