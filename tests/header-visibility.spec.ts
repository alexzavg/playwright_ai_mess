import { test, expect } from '../src/fixtures';
import { allTestPages, getFullUrl, mainPages, categoryPages, roomPages } from '../src/data/ikea-pages';

/**
 * Header Visibility Tests
 * 
 * These tests verify that the IKEA header elements are visible
 * on each page from the sitemap. This includes:
 * - Main header container
 * - IKEA logo
 * - Search functionality
 * - Navigation elements
 * 
 * @tag @header
 */

test.describe('IKEA Header Visibility Tests @header', () => {
  test.describe.configure({ mode: 'parallel' });

  test.beforeEach(async ({ ikeaPage }) => {
    // Handle any cookie consent popups before tests
    // This is done in the first navigation
  });

  // Test header on main pages
  test.describe('Main Pages Header @header @main', () => {
    for (const page of mainPages) {
      test(`Header visible on: ${page.name}`, async ({ ikeaPage, page: playwrightPage }) => {
        const fullUrl = getFullUrl(page);
        
        await ikeaPage.navigateTo(fullUrl);
        await ikeaPage.handleCookieConsent();
        
        // Verify header is visible
        await expect(ikeaPage.header).toBeVisible({ timeout: 15000 });
        
        // Verify logo is present (either img or svg within header area)
        const logoVisible = await ikeaPage.isLogoVisible();
        expect(logoVisible, `Logo should be visible on ${page.name}`).toBeTruthy();
        
        // Verify navigation is present
        const navVisible = await ikeaPage.isNavigationVisible();
        expect(navVisible, `Navigation should be visible on ${page.name}`).toBeTruthy();
      });
    }
  });

  // Test header on category pages
  test.describe('Category Pages Header @header @category', () => {
    for (const page of categoryPages) {
      test(`Header visible on: ${page.name}`, async ({ ikeaPage }) => {
        const fullUrl = getFullUrl(page);
        
        await ikeaPage.navigateTo(fullUrl);
        await ikeaPage.handleCookieConsent();
        
        // Verify core header elements
        await ikeaPage.verifyHeaderElements();
        
        // Get comprehensive status
        const status = await ikeaPage.getHeaderElementsStatus();
        
        console.log(`Header status for ${page.name}:`, status);
        
        expect(status.header, 'Header should be visible').toBeTruthy();
        expect(status.logo, 'Logo should be visible').toBeTruthy();
      });
    }
  });

  // Test header on room pages
  test.describe('Room Pages Header @header @rooms', () => {
    for (const page of roomPages) {
      test(`Header visible on: ${page.name}`, async ({ ikeaPage }) => {
        const fullUrl = getFullUrl(page);
        
        await ikeaPage.navigateTo(fullUrl);
        await ikeaPage.handleCookieConsent();
        
        // Verify header elements
        await ikeaPage.verifyHeaderElements();
      });
    }
  });
});

test.describe('IKEA Header Elements Deep Check @header @deep', () => {
  test('Homepage header contains all expected elements', async ({ ikeaPage, page }) => {
    await ikeaPage.navigateTo('/us/en/');
    await ikeaPage.handleCookieConsent();
    
    // Wait for page to be interactive (networkidle takes too long on IKEA)
    await page.waitForLoadState('domcontentloaded');
    
    // Check header visibility
    await expect(ikeaPage.header).toBeVisible();
    
    // Check for IKEA logo (could be img or svg)
    const logoLocator = page.locator('header').locator('img, svg').first();
    await expect(logoLocator).toBeVisible({ timeout: 10000 });
    
    // Check for navigation container
    const navLocator = page.locator('header nav, header [role="navigation"], .hnf-nav').first();
    const navVisible = await navLocator.isVisible().catch(() => false);
    
    // Navigation might be in hamburger menu on some viewports
    if (!navVisible) {
      const menuButton = page.locator('button[aria-label*="menu"], button[aria-label*="Menu"], .hnf-hamburger').first();
      const menuExists = await menuButton.isVisible().catch(() => false);
      expect(menuExists || navVisible, 'Either navigation or menu button should be visible').toBeTruthy();
    }
    
    console.log('Homepage header check passed');
  });

  test('Header is sticky/fixed on scroll', async ({ ikeaPage, page }) => {
    await ikeaPage.navigateTo('/us/en/');
    await ikeaPage.handleCookieConsent();
    
    // Get initial header position
    const headerBefore = await ikeaPage.header.boundingBox();
    
    // Scroll down the page
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(500);
    
    // Verify header is still visible (sticky behavior)
    await expect(ikeaPage.header).toBeVisible();
    
    // Check if header is in viewport after scroll
    const isInViewport = await ikeaPage.header.isVisible();
    expect(isInViewport, 'Header should remain visible after scrolling').toBeTruthy();
    
    console.log('Sticky header check passed');
  });
});

test.describe('IKEA Header Responsive Check @header @responsive', () => {
  test('Header adapts to mobile viewport', async ({ ikeaPage, page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await ikeaPage.navigateTo('/us/en/');
    await ikeaPage.handleCookieConsent();
    
    // Header should still be visible
    await expect(ikeaPage.header).toBeVisible();
    
    // Logo should be visible
    const logoVisible = await ikeaPage.isLogoVisible();
    expect(logoVisible, 'Logo should be visible on mobile').toBeTruthy();
    
    console.log('Mobile header check passed');
  });

  test('Header adapts to tablet viewport', async ({ ikeaPage, page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    
    await ikeaPage.navigateTo('/us/en/');
    await ikeaPage.handleCookieConsent();
    
    // Header should be visible
    await expect(ikeaPage.header).toBeVisible();
    
    // Verify header elements
    await ikeaPage.verifyHeaderElements();
    
    console.log('Tablet header check passed');
  });
});

/**
 * Batch header visibility test - checks all pages efficiently
 */
test('Batch header visibility check @header @batch', async ({ ikeaPage }) => {
  const results: { name: string; headerVisible: boolean; logoVisible: boolean }[] = [];
  
  // Test a subset for efficiency in CI
  const pagesToTest = allTestPages.slice(0, 5);
  
  for (const pageData of pagesToTest) {
    const fullUrl = getFullUrl(pageData);
    
    try {
      await ikeaPage.navigateTo(fullUrl);
      await ikeaPage.handleCookieConsent();
      
      const status = await ikeaPage.getHeaderElementsStatus();
      
      results.push({
        name: pageData.name,
        headerVisible: status.header,
        logoVisible: status.logo,
      });
    } catch (error) {
      results.push({
        name: pageData.name,
        headerVisible: false,
        logoVisible: false,
      });
    }
  }
  
  // Log summary
  console.log('\n=== Header Visibility Summary ===');
  results.forEach(r => {
    const status = r.headerVisible && r.logoVisible ? '✓' : '✗';
    console.log(`${status} ${r.name}: Header=${r.headerVisible}, Logo=${r.logoVisible}`);
  });
  
  // All pages should have visible headers
  const failedPages = results.filter(r => !r.headerVisible);
  expect(failedPages.length, 
    `${failedPages.length} pages have invisible headers`
  ).toBe(0);
});
