# IKEA Sitemap Testing with Playwright

[![Playwright Tests](https://github.com/YOUR_USERNAME/playwright_ai_mess/actions/workflows/playwright.yml/badge.svg)](https://github.com/YOUR_USERNAME/playwright_ai_mess/actions/workflows/playwright.yml)

A comprehensive Playwright test suite for testing IKEA website pages collected from their sitemap. This project includes:

- **Health Check Tests**: Verify all pages return HTTP 200 status
- **Header Visibility Tests**: Verify header elements are visible on all pages
- **Page Object Model (POM)**: Clean, maintainable test architecture
- **GitHub Actions CI/CD**: Automated testing on every push

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Running Tests](#running-tests)
- [Test Reports](#test-reports)
- [GitHub Actions](#github-actions)
- [Configuration](#configuration)
- [Adding New Tests](#adding-new-tests)

## Prerequisites

- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 8.0.0 or higher

## Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/playwright_ai_mess.git
   cd playwright_ai_mess
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Install Playwright browsers**:
   ```bash
   npx playwright install
   ```

## Project Structure

```
playwright_ai_mess/
├── .github/
│   └── workflows/
│       └── playwright.yml      # GitHub Actions workflow
├── src/
│   ├── data/
│   │   └── ikea-pages.ts       # IKEA page URLs from sitemap
│   ├── fixtures/
│   │   └── test-fixtures.ts    # Custom test fixtures
│   ├── pages/
│   │   ├── BasePage.ts         # Base page object class
│   │   └── IkeaPage.ts         # IKEA-specific page object
│   └── utils/
│       ├── http-client.ts      # HTTP utilities for health checks
│       └── sitemap-parser.ts   # Sitemap parsing utilities
├── tests/
│   ├── health-check.spec.ts    # Health check tests
│   └── header-visibility.spec.ts # Header visibility tests
├── playwright.config.ts        # Playwright configuration
├── package.json
├── tsconfig.json
└── README.md
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run health check tests only
```bash
npm run test:health
```

### Run header visibility tests only
```bash
npm run test:header
```

### Run tests in headed mode (see browser)
```bash
npm run test:headed
```

### Run tests in debug mode
```bash
npm run test:debug
```

### Run tests with UI mode
```bash
npm run test:ui
```

### Run specific browser
```bash
# Chromium only
npx playwright test --project=chromium

# Firefox only
npx playwright test --project=firefox

# WebKit (Safari) only
npx playwright test --project=webkit
```

### Run tests by tag
```bash
# Smoke tests (quick sanity check)
npx playwright test --grep @smoke

# All health tests
npx playwright test --grep @health

# All header tests
npx playwright test --grep @header
```

## Test Reports

### Generate and view HTML report
```bash
npm run test:report
```

This opens an interactive HTML report showing:
- Test results summary
- Individual test details
- Screenshots on failure
- Video recordings (on retry)
- Trace viewer links

### Report locations
- **HTML Report**: `playwright-report/index.html`
- **JSON Results**: `test-results/results.json`
- **Screenshots**: `test-results/` (on failure)

## GitHub Actions

The project includes a comprehensive GitHub Actions workflow that:

### Triggers
- **Push**: Runs on push to `main` or `master`
- **Pull Request**: Runs on PRs to `main` or `master`
- **Scheduled**: Runs daily at 6 AM UTC
- **Manual**: Can be triggered manually with test type selection

### Jobs
1. **test**: Full test suite on Chromium
2. **smoke-tests**: Quick smoke tests for fast feedback
3. **health-check**: API-only health checks
4. **report**: Aggregates and summarizes results

### Manual Trigger Options
Navigate to Actions → IKEA Sitemap Tests → Run workflow:
- `all`: Run all tests
- `health`: Run health checks only
- `header`: Run header tests only
- `smoke`: Run smoke tests only

### Artifacts
Test reports are uploaded as artifacts and retained for:
- Full reports: 30 days
- Smoke reports: 7 days
- Health check reports: 14 days
- Failure artifacts: 7 days

## Configuration

### Playwright Config (`playwright.config.ts`)

Key settings:
- **Base URL**: `https://www.ikea.com`
- **Timeout**: 60 seconds per test
- **Retries**: 2 on CI, 0 locally
- **Workers**: 4 on CI, auto locally
- **Browsers**: Chromium, Firefox, WebKit + mobile

### Adding Pages to Test

Edit `src/data/ikea-pages.ts` to add more pages:

```typescript
export const categoryPages: IkeaTestPage[] = [
  {
    url: '/us/en/cat/your-category/',
    name: 'Your Category Name',
    category: 'category',
  },
  // ... add more pages
];
```

## Adding New Tests

### 1. Create a new test file
```typescript
// tests/my-new-test.spec.ts
import { test, expect } from '../src/fixtures';
import { allTestPages } from '../src/data/ikea-pages';

test.describe('My New Tests @mytag', () => {
  test('my test case', async ({ ikeaPage }) => {
    await ikeaPage.navigateTo('/us/en/');
    // ... your test logic
  });
});
```

### 2. Use Page Objects
```typescript
import { IkeaPage } from '../src/pages/IkeaPage';

// The ikeaPage fixture is automatically available
test('using page object', async ({ ikeaPage }) => {
  await ikeaPage.navigateTo('/us/en/');
  await ikeaPage.handleCookieConsent();
  await expect(ikeaPage.header).toBeVisible();
});
```

### 3. Add custom page elements
Extend `IkeaPage` class in `src/pages/IkeaPage.ts`:

```typescript
// Add new locators
readonly myElement: Locator;

constructor(page: Page) {
  super(page);
  this.myElement = page.locator('[data-testid="my-element"]');
}

// Add new methods
async myCustomAction(): Promise<void> {
  await this.myElement.click();
}
```

## Troubleshooting

### Tests timing out
- Increase timeout in `playwright.config.ts`
- Check if IKEA website is accessible
- Try running with `--debug` flag

### Cookie consent issues
- The `handleCookieConsent()` method handles this automatically
- If issues persist, check the cookie banner selectors in `IkeaPage.ts`

### CI failures
- Check GitHub Actions logs for details
- Download artifacts for screenshots/videos
- Ensure all browsers are installed

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests locally
5. Submit a pull request
