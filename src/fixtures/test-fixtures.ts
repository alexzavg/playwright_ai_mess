import { test as base } from '@playwright/test';
import { IkeaPage } from '../pages/IkeaPage';

/**
 * Extended test fixtures for IKEA testing
 */
export interface IkeaFixtures {
  ikeaPage: IkeaPage;
}

/**
 * Extended test with IKEA-specific fixtures
 */
export const test = base.extend<IkeaFixtures>({
  ikeaPage: async ({ page }, use) => {
    const ikeaPage = new IkeaPage(page);
    await use(ikeaPage);
  },
});

export { expect } from '@playwright/test';
