import { test, expect } from '@playwright/test';
import { allTestPages, getFullUrl, IkeaTestPage } from '../src/data/ikea-pages';
import { checkUrlHealth, isHealthyResponse } from '../src/utils/http-client';

/**
 * Health Check Tests
 * 
 * These tests verify that all IKEA pages from the sitemap are accessible
 * and return successful HTTP responses (status 200-399).
 * 
 * @tag @health
 */

test.describe('IKEA Sitemap Health Checks @health', () => {
  test.describe.configure({ mode: 'parallel' });

  // Generate a test for each page in the sitemap
  for (const page of allTestPages) {
    test(`Health check: ${page.name} (${page.category})`, async ({ request }) => {
      const fullUrl = getFullUrl(page);
      
      const result = await checkUrlHealth(request, fullUrl);
      
      // Log detailed information for debugging
      console.log(`URL: ${result.url}`);
      console.log(`Status: ${result.status}`);
      console.log(`Response Time: ${result.responseTime}ms`);
      
      if (result.error) {
        console.log(`Error: ${result.error}`);
      }
      
      // Assert the page is healthy
      expect(isHealthyResponse(result), 
        `Expected ${page.name} to return a healthy response. Got status: ${result.status}`
      ).toBeTruthy();
      
      // Assert response time is reasonable (under 30 seconds)
      expect(result.responseTime).toBeLessThan(30000);
    });
  }
});

test.describe('IKEA Core Pages Health Check @health @smoke', () => {
  const corePages: { url: string; name: string }[] = [
    { url: 'https://www.ikea.com/us/en/', name: 'US Homepage' },
    { url: 'https://www.ikea.com/us/en/offers/', name: 'Offers Page' },
    { url: 'https://www.ikea.com/us/en/new/', name: 'New Products Page' },
  ];

  for (const page of corePages) {
    test(`Core page accessible: ${page.name}`, async ({ request }) => {
      const response = await request.get(page.url, {
        timeout: 30000,
        failOnStatusCode: false,
      });

      expect(response.ok(), 
        `Expected ${page.name} (${page.url}) to return OK status. Got: ${response.status()}`
      ).toBeTruthy();
    });
  }
});

test.describe('IKEA API Health Check @health @api', () => {
  test('Sitemap is accessible', async ({ request }) => {
    const response = await request.get('https://www.ikea.com/sitemaps/sitemap.xml', {
      timeout: 30000,
    });

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('xml');
  });

  test('Robots.txt is accessible', async ({ request }) => {
    const response = await request.get('https://www.ikea.com/robots.txt', {
      timeout: 30000,
    });

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
  });
});

/**
 * Batch health check test - useful for CI with limited time
 */
test('Batch health check - all pages @health @batch', async ({ request }) => {
  const results: { page: IkeaTestPage; healthy: boolean; status: number }[] = [];
  
  // Check all pages in parallel batches
  const batchSize = 5;
  for (let i = 0; i < allTestPages.length; i += batchSize) {
    const batch = allTestPages.slice(i, i + batchSize);
    
    const batchResults = await Promise.all(
      batch.map(async (page) => {
        const fullUrl = getFullUrl(page);
        const result = await checkUrlHealth(request, fullUrl);
        return {
          page,
          healthy: isHealthyResponse(result),
          status: result.status,
        };
      })
    );
    
    results.push(...batchResults);
  }
  
  // Log summary
  const healthyCount = results.filter(r => r.healthy).length;
  const unhealthyPages = results.filter(r => !r.healthy);
  
  console.log(`\n=== Health Check Summary ===`);
  console.log(`Total pages: ${results.length}`);
  console.log(`Healthy: ${healthyCount}`);
  console.log(`Unhealthy: ${unhealthyPages.length}`);
  
  if (unhealthyPages.length > 0) {
    console.log(`\nUnhealthy pages:`);
    unhealthyPages.forEach(r => {
      console.log(`  - ${r.page.name}: Status ${r.status}`);
    });
  }
  
  // All pages should be healthy
  expect(unhealthyPages.length, 
    `${unhealthyPages.length} pages returned unhealthy responses`
  ).toBe(0);
});
