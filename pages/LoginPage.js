const { expect } = require('@playwright/test');

class LoginPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.username = page.locator('#username');
    this.password = page.locator('#password');
    this.loginButton = page.locator('[name="login"]');
    this.errorMessage = page.locator('.kc-feedback-text, #input-error, [role="alert"]');
  }

  async open() {
    await this.page.goto('https://registry.nsr.openg2p.org/');
  }

  async login(username, password) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  async assertOnLoginPage() {
    await expect(this.username).toBeVisible();
    await expect(this.password).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  async assertLoginSuccessful() {
    await expect(this.username).toBeHidden({ timeout: 15000 });
    await expect(this.page).toHaveURL(/registry\.nsr\.openg2p\.org\/en/);
  }

  async getErrorMessage() {
    await this.errorMessage.first().waitFor({ state: 'visible', timeout: 10000 });
    return (await this.errorMessage.first().textContent())?.trim();
  }

  async assertLoginFailed(expectedMessage) {
    await expect(this.username).toBeVisible();
    await expect(this.password).toBeVisible();
    await expect(this.errorMessage.first()).toBeVisible({ timeout: 10000 });
    if (expectedMessage) {
      await expect(this.errorMessage.first()).toContainText(expectedMessage);
    }
    await expect(this.page).not.toHaveURL(/registry\.nsr\.openg2p\.org\/en/);
  }
}module.exports = { LoginPage };
