/**
 * Curated list of IKEA pages for testing
 * These URLs are sampled from the IKEA US English sitemap
 * 
 * Categories:
 * - Main pages (homepage, offers, new products)
 * - Category pages (furniture categories)
 * - Room pages
 * - Content pages
 */

export interface IkeaTestPage {
  url: string;
  name: string;
  category: 'main' | 'category' | 'offers' | 'new' | 'rooms' | 'ideas';
}

/**
 * Main/Core pages that should always be accessible
 */
export const mainPages: IkeaTestPage[] = [
  {
    url: '/us/en/',
    name: 'US Homepage',
    category: 'main',
  },
  {
    url: '/us/en/offers/limited-time-offers/',
    name: 'Limited Time Offers',
    category: 'offers',
  },
  {
    url: '/us/en/offers/family-offers/',
    name: 'Family Offers',
    category: 'offers',
  },
  {
    url: '/us/en/new/new-products/',
    name: 'New Products',
    category: 'new',
  },
];

/**
 * Category pages from the sitemap
 */
export const categoryPages: IkeaTestPage[] = [
  {
    url: '/us/en/cat/workspace-desks-chairs-fu004/',
    name: 'Workspace Desks & Chairs',
    category: 'category',
  },
  {
    url: '/us/en/cat/wooden-toys-18738/',
    name: 'Wooden Toys',
    category: 'category',
  },
  {
    url: '/us/en/cat/wreaths-flowers-garlands-49159/',
    name: 'Wreaths, Flowers & Garlands',
    category: 'category',
  },
  {
    url: '/us/en/cat/accent-tables-10705/',
    name: 'Accent Tables',
    category: 'category',
  },
  {
    url: '/us/en/cat/accessories-for-enhet-50009/',
    name: 'Accessories for ENHET',
    category: 'category',
  },
  {
    url: '/us/en/cat/accessories-for-appliances-49968/',
    name: 'Accessories for Appliances',
    category: 'category',
  },
  {
    url: '/us/en/cat/accessories-fittings-700674/',
    name: 'Accessories & Fittings',
    category: 'category',
  },
];

/**
 * Room inspiration pages
 */
export const roomPages: IkeaTestPage[] = [
  {
    url: '/us/en/rooms/bedroom/',
    name: 'Bedroom',
    category: 'rooms',
  },
  {
    url: '/us/en/rooms/living-room/',
    name: 'Living Room',
    category: 'rooms',
  },
  {
    url: '/us/en/rooms/kitchen/',
    name: 'Kitchen',
    category: 'rooms',
  },
  {
    url: '/us/en/rooms/bathroom/',
    name: 'Bathroom',
    category: 'rooms',
  },
  {
    url: '/us/en/rooms/home-office/',
    name: 'Home Office',
    category: 'rooms',
  },
];

/**
 * Ideas and inspiration pages
 */
export const ideaPages: IkeaTestPage[] = [
  {
    url: '/us/en/ideas/',
    name: 'Ideas Hub',
    category: 'ideas',
  },
];

/**
 * All test pages combined
 */
export const allTestPages: IkeaTestPage[] = [
  ...mainPages,
  ...categoryPages,
  ...roomPages,
  ...ideaPages,
];

/**
 * Get pages by category
 */
export function getPagesByCategory(category: IkeaTestPage['category']): IkeaTestPage[] {
  return allTestPages.filter(page => page.category === category);
}

/**
 * Get a subset of pages for quick smoke testing
 */
export function getSmokeTestPages(): IkeaTestPage[] {
  return [
    mainPages[0], // Homepage
    categoryPages[0], // One category
    roomPages[0], // One room
  ];
}

/**
 * Full URLs with base
 */
export function getFullUrl(page: IkeaTestPage, baseUrl: string = 'https://www.ikea.com'): string {
  return `${baseUrl}${page.url}`;
}
