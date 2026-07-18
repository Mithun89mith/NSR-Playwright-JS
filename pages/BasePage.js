// @ts-check

/**
 * BasePage
 * Holds behaviour shared by every page object in the suite (navigation,
 * toast/notification handling, generic waits, table helpers) so individual
 * page objects stay focused on page-specific locators/actions only.
 */
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;

    this.locators = {
      toast: '[role="alert"], .toast, .p-toast-message, .notification',
      loadingSpinner: '.spinner, .loading, [data-testid="loading"], .p-progress-spinner',
      pageTitle: 'h1, [data-testid="page-title"]',
      confirmDialogButton: 'button:has-text("Confirm"), button:has-text("Yes")',
      cancelDialogButton: 'button:has-text("Cancel"), button:has-text("No")',
      genericModal: '[role="dialog"], .modal, .p-dialog',
    };
  }

  async goto(path = '/') {
    await this.page.goto(path);
    await this.waitForPageReady();
  }

  async waitForPageReady() {
    await this.page.waitForLoadState('domcontentloaded');
    const spinner = this.page.locator(this.locators.loadingSpinner).first();
    if (await spinner.isVisible().catch(() => false)) {
      await spinner.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
    }
  }

  async getToastMessage() {
    const toast = this.page.locator(this.locators.toast).first();
    await toast.waitFor({ state: 'visible', timeout: 10000 });
    return (await toast.textContent())?.trim();
  }

  async confirmDialog() {
    await this.page.locator(this.locators.confirmDialogButton).first().click();
  }

  async cancelDialog() {
    await this.page.locator(this.locators.cancelDialogButton).first().click();
  }

  /** @param {string} locator */
  async isVisible(locator) {
    return this.page.locator(locator).first().isVisible().catch(() => false);
  }

  /** @param {string} text */
  async clickByText(text) {
    await this.page.getByText(text, { exact: false }).first().click();
  }

  /** @param {string} name */
  async takeScreenshot(name) {
    await this.page.screenshot({ path: `test-results/manual-screenshots/${name}.png`, fullPage: true });
  }

  async currentUrl() {
    return this.page.url();
  }

  /** @param {string} text */
  async findTableRowByText(text) {
    return this.page.locator('table tr', { hasText: text }).first();
  }

  async getPageHeading() {
    return this.page.locator(this.locators.pageTitle).first().textContent();
  }
}

module.exports = { BasePage };
