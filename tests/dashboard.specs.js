const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { Dashboard } = require('../pages/Dashboard');

const VALID_USER = 'mithun@openg2p.org';
const VALID_PASSWORD = 'mithun123';

async function loginAndOpenDashboard(page) {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.assertOnLoginPage();
  await loginPage.login(VALID_USER, VALID_PASSWORD);
  await loginPage.assertLoginSuccessful();
  return new Dashboard(page);
}

test.describe('Dashboard', () => {
  test('dashboard loads successfully after login', async ({ page }) => {
    const dashboard = await loginAndOpenDashboard(page);
    await dashboard.assertDashboardLoaded();
  });

  test('dashboard displays registry logo', async ({ page }) => {
    const dashboard = await loginAndOpenDashboard(page);
    await dashboard.assertDashboardLoaded();
    await dashboard.assertRegistryLogoVisible();
  });

  test('dashboard shows logged-in user profile', async ({ page }) => {
    const dashboard = await loginAndOpenDashboard(page);
    await dashboard.assertDashboardLoaded();
    await dashboard.assertUserProfileVisible('Mithun Chourasia');
  });

  test('dashboard displays summary widget cards', async ({ page }) => {
    const dashboard = await loginAndOpenDashboard(page);
    await dashboard.assertDashboardLoaded();

    const widgetCount = await dashboard.getWidgetCount();
    expect(widgetCount).toBeGreaterThan(0);
  });

  test('dashboard displays search bar', async ({ page }) => {
    const dashboard = await loginAndOpenDashboard(page);
    await dashboard.assertDashboardLoaded();
    await dashboard.assertSearchBarVisible();
  });

  test('dashboard displays expected widget titles', async ({ page }) => {
    const dashboard = await loginAndOpenDashboard(page);
    await dashboard.assertDashboardLoaded();
    await dashboard.assertWidgetTitlesVisible();
  });
});
