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
      searchFilter: 'button.flex.h-14.w-full:has-text("Individuals")',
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
    const titles = await this.page.locator(this.locators.widgetTitle).allTextContents();
    return titles.map((t) => t.trim()).filter(Boolean);
  }

  async getWidgetCount() {
    return this.page.locator(this.locators.widgetTitle).count();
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
