import * as xml2js from 'xml2js';

export interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

export interface SitemapIndex {
  loc: string;
}

/**
 * Parse XML sitemap content to extract URLs
 */
export async function parseSitemap(xmlContent: string): Promise<SitemapUrl[]> {
  const parser = new xml2js.Parser({ explicitArray: false });
  const result = await parser.parseStringPromise(xmlContent);
  
  if (result.urlset && result.urlset.url) {
    const urls = Array.isArray(result.urlset.url) 
      ? result.urlset.url 
      : [result.urlset.url];
    
    return urls.map((url: Record<string, string>) => ({
      loc: url.loc,
      lastmod: url.lastmod,
      changefreq: url.changefreq,
      priority: url.priority,
    }));
  }
  
  return [];
}

/**
 * Parse sitemap index to get list of sitemap files
 */
export async function parseSitemapIndex(xmlContent: string): Promise<SitemapIndex[]> {
  const parser = new xml2js.Parser({ explicitArray: false });
  const result = await parser.parseStringPromise(xmlContent);
  
  if (result.sitemapindex && result.sitemapindex.sitemap) {
    const sitemaps = Array.isArray(result.sitemapindex.sitemap)
      ? result.sitemapindex.sitemap
      : [result.sitemapindex.sitemap];
    
    return sitemaps.map((sitemap: Record<string, string>) => ({
      loc: sitemap.loc,
    }));
  }
  
  return [];
}

/**
 * Fetch sitemap content from URL
 */
export async function fetchSitemap(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch sitemap: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

/**
 * Filter URLs by locale/region
 */
export function filterUrlsByLocale(urls: SitemapUrl[], locale: string): SitemapUrl[] {
  return urls.filter(url => url.loc.includes(`/${locale}/`));
}

/**
 * Get a sample of URLs for testing (to avoid testing thousands of pages)
 */
export function sampleUrls(urls: SitemapUrl[], count: number): SitemapUrl[] {
  if (urls.length <= count) return urls;
  
  const step = Math.floor(urls.length / count);
  const sampled: SitemapUrl[] = [];
  
  for (let i = 0; i < urls.length && sampled.length < count; i += step) {
    sampled.push(urls[i]);
  }
  
  return sampled;
}

/**
 * Categorize URLs by type (product, category, content, etc.)
 */
export function categorizeUrls(urls: SitemapUrl[]): Record<string, SitemapUrl[]> {
  const categories: Record<string, SitemapUrl[]> = {
    products: [],
    categories: [],
    offers: [],
    rooms: [],
    ideas: [],
    stores: [],
    other: [],
  };

  for (const url of urls) {
    const loc = url.loc.toLowerCase();
    
    if (loc.includes('/p/') || loc.includes('/products/')) {
      categories.products.push(url);
    } else if (loc.includes('/cat/')) {
      categories.categories.push(url);
    } else if (loc.includes('/offers/')) {
      categories.offers.push(url);
    } else if (loc.includes('/rooms/')) {
      categories.rooms.push(url);
    } else if (loc.includes('/ideas/')) {
      categories.ideas.push(url);
    } else if (loc.includes('/stores/')) {
      categories.stores.push(url);
    } else {
      categories.other.push(url);
    }
  }

  return categories;
}
