const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const VALID_USER = 'mithun@openg2p.org';
const VALID_PASSWORD = 'mithun123';

test.describe('Login', () => {
  test('login with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.assertOnLoginPage();
    await loginPage.login(VALID_USER, VALID_PASSWORD);
    await loginPage.assertLoginSuccessful();
    await expect(page).not.toHaveURL(/login/i);
  });

  test('invalid username and password show error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.assertOnLoginPage();
    await loginPage.login('invalid@test.com', 'wrongpassword');
    await loginPage.assertLoginFailed('Invalid username or password');
  });

  test('valid username with wrong password shows error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.assertOnLoginPage();
    await loginPage.login(VALID_USER, 'wrongpassword');
    await loginPage.assertLoginFailed('Invalid username or password');
  });

  test('invalid username with valid password shows error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.assertOnLoginPage();
    await loginPage.login('invalid@test.com', VALID_PASSWORD);
    await loginPage.assertLoginFailed('Invalid username or password');
  });

  test('empty credentials keep user on login page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.assertOnLoginPage();
    await loginPage.login('', '');
    await loginPage.assertOnLoginPage();
    await expect(page).not.toHaveURL(/registry\.nsr\.openg2p\.org\/en/);
  });
});
