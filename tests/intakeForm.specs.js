const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { Dashboard } = require('../pages/Dashboard');
const { IntakeFormPage } = require('../pages/IntakeFormPage');

const VALID_USER = 'mithun@openg2p.org';
const VALID_PASSWORD = 'mithun123';

async function login(page) {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.assertOnLoginPage();
  await loginPage.login(VALID_USER, VALID_PASSWORD);
  await loginPage.assertLoginSuccessful();
}

async function openIndividualIntakeForm(page) {
  const dashboard = new Dashboard(page);
  await dashboard.assertDashboardLoaded();
  await dashboard.goToIndividualsIntakeList();

  const intakeFormPage = new IntakeFormPage(page);
  await intakeFormPage.assertOnIndividualsIntakeListPage();
  await intakeFormPage.openIndividualIntakeForm();
  await intakeFormPage.assertIndividualIntakeFormOpen();
  return intakeFormPage;
}

test.describe('Intake Form', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(180000);

  test('open individual intake form from dashboard search', async ({ page }) => {
    await login(page);
    await openIndividualIntakeForm(page);
  });

  test('saves identifier section when clicking next', async ({ page }) => {
    await login(page);
    const intakeFormPage = await openIndividualIntakeForm(page);

    await intakeFormPage.fillIdentifierSection();
    await intakeFormPage.clickNext();

    const headerText = await intakeFormPage.getSectionHeaderText('individual_registration_identifier');
    expect(headerText).toMatch(/Saved/i);
  });

  test('submit individual intake form section by section', async ({ page }) => {
    await login(page);
    const intakeFormPage = await openIndividualIntakeForm(page);

    await intakeFormPage.fillAllSectionsAndAdvance();
    await intakeFormPage.submitForm();
    await intakeFormPage.assertSubmissionSuccessful();
  });
});
