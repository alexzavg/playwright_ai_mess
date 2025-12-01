import { APIRequestContext } from '@playwright/test';

export interface HealthCheckResult {
  url: string;
  status: number;
  ok: boolean;
  responseTime: number;
  error?: string;
}

/**
 * Perform health check on a URL using Playwright's API request context
 */
export async function checkUrlHealth(
  request: APIRequestContext,
  url: string
): Promise<HealthCheckResult> {
  const startTime = Date.now();
  
  try {
    const response = await request.get(url, {
      timeout: 30000,
      failOnStatusCode: false,
    });
    
    const responseTime = Date.now() - startTime;
    
    return {
      url,
      status: response.status(),
      ok: response.ok(),
      responseTime,
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    return {
      url,
      status: 0,
      ok: false,
      responseTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Batch health check multiple URLs
 */
export async function batchHealthCheck(
  request: APIRequestContext,
  urls: string[],
  concurrency: number = 5
): Promise<HealthCheckResult[]> {
  const results: HealthCheckResult[] = [];
  
  for (let i = 0; i < urls.length; i += concurrency) {
    const batch = urls.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map(url => checkUrlHealth(request, url))
    );
    results.push(...batchResults);
  }
  
  return results;
}

/**
 * Check if response indicates a healthy page
 */
export function isHealthyResponse(result: HealthCheckResult): boolean {
  return result.ok && result.status >= 200 && result.status < 400;
}
