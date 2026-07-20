// @ts-check
const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class Dashboard extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);

    this.locators = {
      ...this.locators,
      configurationButton: 'button:has-text("Configuration")',
      languageButton: 'button:has-text("English")',
      userProfileButton: 'button:has(img[alt="User Avatar"])',
      widgetCard: 'button.bg-transparent.p-0.text-left, .min-h-40 button',
      widgetTitle: 'h3',
      searchInput: 'input[placeholder*="Search Records"], input[placeholder*="Search"]',
      searchFilter: 'button.flex.h-14.w-full',
      searchButton: 'button:has(img[alt="Search"]), button[aria-label="Search"]',
      registryLogo: 'img[alt="Registry Logo"]',
    };
  }

  get configurationButton() {
    return this.page.locator(this.locators.configurationButton);
  }

  get languageButton() {
    return this.page.locator(this.locators.languageButton);
  }

  get userProfileButton() {
    return this.page.locator(this.locators.userProfileButton).first();
  }

  get widgetCards() {
    return this.page.locator(this.locators.widgetCard);
  }

  get searchInput() {
    return this.page.locator(this.locators.searchInput);
  }

  get searchFilter() {
    return this.page.locator(this.locators.searchFilter);
  }

  get searchButton() {
    return this.page.locator(this.locators.searchButton).first();
  }

  /** @param {string} widgetTitle */
  async openWidget(widgetTitle) {
    await this.clickWidget(widgetTitle);
    await this.waitForPageReady();
  }

  /** @param {'Individuals' | 'Households'} category */
  async selectSearchCategory(category) {
    await this.searchFilter.first().click();
    await this.page.locator('button.block.w-full.h-14', { hasText: category }).click();
  }

  async searchIntakeSubmissions() {
    await expect(this.searchInput).toHaveAttribute('placeholder', /Search Intake Form Submissions/i);
    await this.searchButton.click();
    await this.waitForPageReady();
  }

  async goToIndividualsIntakeList() {
    await this.openWidget('Intake');
    await this.selectSearchCategory('Individuals');
    await this.searchIntakeSubmissions();
  }

  async waitForDashboardContent() {
    await expect(this.page.getByText('Loading...')).toBeHidden({ timeout: 20000 }).catch(() => {});
    await expect(this.page.locator(this.locators.widgetTitle, { hasText: 'Registers' })).toBeVisible({ timeout: 20000 });
    await expect(this.searchInput).toBeVisible({ timeout: 20000 });
  }

  async assertDashboardLoaded() {
    await this.waitForPageReady();
    await expect(this.page).toHaveURL(/registry\.nsr\.openg2p\.org\/en/);
    await this.waitForDashboardContent();
    await expect(this.userProfileButton).toBeVisible({ timeout: 15000 });
  }

  async getVisibleWidgetTitles() {
    const titles = await this.widgetCards.locator(this.locators.widgetTitle).allTextContents();
    return titles.map((t) => t.trim()).filter(Boolean);
  }

  /** @param {RegExp[]} [patterns] */
  async assertWidgetTitlesVisible(patterns) {
    const titles = await this.getVisibleWidgetTitles();

    expect(titles.length, `Expected dashboard widgets, got: ${titles.join(', ')}`).toBeGreaterThan(0);
    expect(new Set(titles).size, `Duplicate widget titles found: ${titles.join(', ')}`).toBe(titles.length);

    const requiredPatterns = patterns || [
      /Registers/i,
      /Intake/i,
      /Change Requests/i,
      /My Tasks/i,
      /Messages|Data Exchange/i,
    ];

    for (const pattern of requiredPatterns) {
      expect(
        titles.some((title) => pattern.test(title)),
        `Expected a widget matching ${pattern} in ${titles.join(', ')}`
      ).toBe(true);
    }
  }

  async getWidgetCount() {
    return this.widgetCards.locator(this.locators.widgetTitle).count();
  }

  /** @param {string} title */
  async isWidgetVisible(title) {
    return this.page.locator(this.locators.widgetTitle, { hasText: title }).first().isVisible().catch(() => false);
  }

  /** @param {string} title */
  async clickWidget(title) {
    const widget = this.page.getByRole('button').filter({
      has: this.page.locator(this.locators.widgetTitle, { hasText: title }),
    });
    await widget.first().click();
    await this.waitForPageReady();
  }

  /** @param {string} username */
  async assertUserProfileVisible(username) {
    await expect(this.userProfileButton).toBeVisible();
    if (username) {
      await expect(this.page.getByRole('button', { name: username })).toBeVisible();
    }
  }

  async assertSearchBarVisible() {
    await expect(this.searchInput).toBeVisible();
    await expect(this.searchFilter).toBeVisible();
  }

  async assertRegistryLogoVisible() {
    await expect(this.page.locator(this.locators.registryLogo)).toBeVisible();
  }
}

module.exports = { Dashboard };
