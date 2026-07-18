// @ts-check
const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

const LOGIN_URL = 'https://registry.nsr.openg2p.org/';

class LoginPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);

    this.locators = {
      ...this.locators,
      usernameInput: '#username',
      passwordInput: '#password',
      loginButton: '[name="login"]',
      errorMessage: '.kc-feedback-text, #input-error, [role="alert"]',
    };
  }

  get username() {
    return this.page.locator(this.locators.usernameInput);
  }

  get password() {
    return this.page.locator(this.locators.passwordInput);
  }

  get loginButton() {
    return this.page.locator(this.locators.loginButton);
  }

  get errorMessage() {
    return this.page.locator(this.locators.errorMessage);
  }

  async open() {
    await this.page.goto(LOGIN_URL);
    await this.waitForPageReady();
  }

  /** @param {string} username @param {string} password */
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

  /** @param {string} [expectedMessage] */
  async assertLoginFailed(expectedMessage) {
    await expect(this.username).toBeVisible();
    await expect(this.password).toBeVisible();
    await expect(this.errorMessage.first()).toBeVisible({ timeout: 10000 });
    if (expectedMessage) {
      await expect(this.errorMessage.first()).toContainText(expectedMessage);
    }
    await expect(this.page).not.toHaveURL(/registry\.nsr\.openg2p\.org\/en/);
  }
}

module.exports = { LoginPage };
