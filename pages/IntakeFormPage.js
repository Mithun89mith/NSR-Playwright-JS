// @ts-check
const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const { generateRid, generatePhone } = require('../utils/helpers');

class IntakeFormPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);

    this.locators = {
      ...this.locators,
      pageHeading: 'text=Individuals - Intake Form',
      individualIntakeFormOption: '[title="Individual Intake Form"]',
      identifierSection: 'text=Identifier',
      nationalIdQuestion: 'text=Do you have Nati',
      nextButton: 'button:has-text("Next")',
      submitButton: 'button:has-text("Submit")',
      successToast: '[role="alert"], .toast-success, .p-toast-message-success',
    };

    this.sectionHeaderIds = [
      'individual_registration_identifier',
      'individual_household_relationship',
      'individual_location_details',
      'individual_contact_details',
      'individual_demographic_details',
      'individual_vulnerability',
      'individual_disability',
      'individual_land',
      'individual_livestock',
      'individual_livelihood',
      'individual_programs',
    ];
  }

  get nextButton() {
    return this.page.getByRole('button', { name: 'Next', exact: true });
  }

  get submitButton() {
    return this.page.getByRole('button', { name: 'Submit', exact: true });
  }

  async assertOnIndividualsIntakeListPage() {
    await this.waitForPageReady();
    await expect(this.page.locator(this.locators.pageHeading)).toBeVisible({ timeout: 15000 });
  }

  async openIndividualIntakeForm() {
    await this.page.getByRole('button', { name: /New Intake/i }).click();
    await this.page.locator(this.locators.individualIntakeFormOption).click();
    await this.waitForPageReady();
  }

  async assertIndividualIntakeFormOpen() {
    await expect(this.page.getByRole('heading', { name: 'Individual Intake Form' })).toBeVisible({ timeout: 15000 });
    await expect(this.page.locator(this.locators.identifierSection)).toBeVisible();
  }

  async fillIdentifierSection() {
    await this.page.getByRole('radio', { name: 'No' }).click();
    await this.page.locator('input[type="text"]:visible').first().fill(generateRid());
  }

  async fillContactSection() {
    const phoneInput = this.page.locator('input[type="text"]:visible, input[type="tel"]:visible').first();
    await expect(phoneInput).toBeVisible({ timeout: 10000 });
    await phoneInput.fill(generatePhone());

    const contactMethod = this.page.locator('select:visible').last();
    await contactMethod.selectOption('CALL');
  }

  async fillDemographicSection() {
    const suffix = 'Test';
    const textInputs = this.page.locator('input[type="text"]:visible');
    const names = ['John', 'Middle', 'Doe', 'Alias'];
    for (let i = 0; i < Math.min(names.length, await textInputs.count()); i++) {
      await textInputs.nth(i).fill(`${names[i]}${suffix}`);
    }

    const date = this.page.locator('input[type="date"]:visible').first();
    if ((await date.isEnabled()) && !(await date.inputValue())) {
      await date.fill('1990-01-01');
    }

    await this.fillVisibleSelects();
  }

  async fillLandSection() {
    const landAccess = this.page.locator('input[type="checkbox"]:visible').first();
    if (!(await landAccess.isChecked())) {
      await landAccess.check();
    }
    await this.page.waitForTimeout(300);

    const landSize = this.page.locator('input[type="text"]:visible, input[type="number"]:visible').first();
    await expect(landSize).toBeVisible({ timeout: 5000 });
    await landSize.fill('2.5');

    const selects = this.page.locator('select:visible');
    if (await selects.count()) {
      await this.selectFirstValidOption(selects.first());
    }
  }

  /** @param {import('@playwright/test').Locator} select @param {string} [excludeValue] */
  async selectFirstValidOption(select, excludeValue) {
    const options = select.locator('option');
    for (let j = 1; j < await options.count(); j++) {
      /** @type {string | null} */
      const value = await options.nth(j).getAttribute('value');
      const text = (await options.nth(j).textContent())?.trim();
      if (!value || !text || /select|choose/i.test(text)) continue;
      if (excludeValue && value === excludeValue) continue;

      await select.selectOption(value);
      return value;
    }
    return null;
  }

  async fillLivelihoodSection() {
    const selects = this.page.locator('select:visible');
    const count = await selects.count();
    if (count < 3) {
      await this.fillVisibleSelects();
      return;
    }

    const primaryValue = await this.selectFirstValidOption(selects.nth(0));
    await this.selectFirstValidOption(selects.nth(2), primaryValue || undefined);

    for (const idx of [1, 3, 4]) {
      if (idx >= count) continue;
      const select = selects.nth(idx);
      if (!(await select.inputValue())) {
        await this.selectFirstValidOption(select);
      }
    }
  }

  /** @param {string} [excludeValue] */
  async fillVisibleSelects(excludeValue) {
    const selects = this.page.locator('select:visible');
    for (let i = 0; i < await selects.count(); i++) {
      const select = selects.nth(i);
      if (await select.inputValue()) continue;
      await this.selectFirstValidOption(select, excludeValue);
    }
  }

  async fillCurrentSection() {
    if (await this.page.getByText(/Primary Livelihood/i).isVisible().catch(() => false)) {
      await this.fillLivelihoodSection();
      return;
    }
    if (await this.page.getByText(/First Name|Last Name/i).isVisible().catch(() => false)) {
      await this.fillDemographicSection();
      return;
    }
    if (await this.page.getByText('Primary Phone').isVisible().catch(() => false)) {
      await this.fillContactSection();
      return;
    }
    await this.fillVisibleSectionFields();
  }

  async fillVisibleSectionFields() {
    const radios = this.page.locator('input[type="radio"]:visible');
    const seenRadios = new Set();
    for (let i = 0; i < await radios.count(); i++) {
      const radio = radios.nth(i);
      /** @type {string | null} */
      const name = await radio.getAttribute('name');
      if (!name || seenRadios.has(name) || name.includes('has_national_id')) continue;
      seenRadios.add(name);
      await radio.click();
    }

    await this.fillVisibleSelects();

    const checkboxes = this.page.locator('input[type="checkbox"]:visible');
    for (let i = 0; i < await checkboxes.count(); i++) {
      const checkbox = checkboxes.nth(i);
      if (!(await checkbox.isChecked())) {
        await checkbox.check().catch(() => checkbox.click());
      }
    }

    const textInputs = this.page.locator(
      'input[type="text"]:visible, input[type="number"]:visible, input[type="email"]:visible, textarea:visible'
    );
    for (let i = 0; i < await textInputs.count(); i++) {
      const input = textInputs.nth(i);
      if (!(await input.isEnabled()) || (await input.inputValue())) continue;
      const placeholder = ((await input.getAttribute('placeholder')) || '').toLowerCase();
      if (placeholder.includes('latitude')) await input.fill('9.010');
      else if (placeholder.includes('longitude')) await input.fill('38.761');
      else if (placeholder.includes('gps')) await input.fill('5');
      else if (placeholder.includes('address')) await input.fill('Addis Ababa test address');
      else if (/hectare|size|amount|number|quantity/i.test(placeholder)) await input.fill('2.5');
      else {
        await input.fill('TestValue');
      }
    }

    const dateInputs = this.page.locator('input[type="date"]:visible');
    for (let i = 0; i < await dateInputs.count(); i++) {
      const date = dateInputs.nth(i);
      if ((await date.isEnabled()) && !(await date.inputValue())) await date.fill('1990-01-01');
    }
  }

  async clickNext() {
    await expect(this.nextButton).toBeVisible({ timeout: 10000 });
    await this.nextButton.click();
    await this.waitForPageReady();
    await this.page.waitForTimeout(1000);
  }

  /** @param {string} sectionId */
  async getSectionHeaderText(sectionId) {
    return (await this.page.locator(`#intake-form-accordion-header-${sectionId}`).textContent())?.trim() || '';
  }

  /** @returns {Promise<string | null>} */
  async findUnsavedSectionId() {
    for (const sectionId of this.sectionHeaderIds) {
      const headerText = await this.getSectionHeaderText(sectionId);
      if (headerText && !/Saved/i.test(headerText)) return sectionId;
    }
    return null;
  }

  /** @param {string} sectionId */
  async openSection(sectionId) {
    const content = this.page.locator(`#intake-form-accordion-content-${sectionId}`);
    const header = this.page.locator(`#intake-form-accordion-header-${sectionId}`);

    if (!(await content.isVisible().catch(() => false))) {
      await header.click();
    }

    await expect(content).toBeVisible({ timeout: 10000 });
    await this.page.waitForTimeout(300);
  }

  /** @param {string} sectionId */
  async isSectionSaved(sectionId) {
    const headerText = await this.getSectionHeaderText(sectionId);
    return /Saved/i.test(headerText);
  }

  /** @param {string} sectionId */
  async waitForSectionSaved(sectionId) {
    await expect
      .poll(async () => await this.getSectionHeaderText(sectionId), { timeout: 15000 })
      .toMatch(/Saved/i);
  }

  /** @param {string} sectionId */
  async fillSectionById(sectionId) {
    switch (sectionId) {
      case 'individual_registration_identifier':
        await this.fillIdentifierSection();
        break;
      case 'individual_contact_details':
        await this.fillContactSection();
        break;
      case 'individual_demographic_details':
        await this.fillDemographicSection();
        break;
      case 'individual_land':
        await this.fillLandSection();
        break;
      case 'individual_livelihood':
        await this.fillLivelihoodSection();
        break;
      default:
        await this.fillVisibleSectionFields();
    }
  }

  async fillAllSectionsAndAdvance() {
    await this.fillIdentifierSection();
    await this.clickNext();
    await this.waitForSectionSaved('individual_registration_identifier');

    for (let attempt = 0; attempt < 20; attempt++) {
      if (await this.submitButton.isEnabled().catch(() => false)) break;

      const unsavedSection = await this.findUnsavedSectionId();
      if (!unsavedSection) break;

      await this.openSection(unsavedSection);
      await this.fillSectionById(unsavedSection);

      if (await this.nextButton.isVisible().catch(() => false)) {
        await this.clickNext();
        await this.waitForSectionSaved(unsavedSection);
      }
    }
  }

  async submitForm() {
    await expect(this.submitButton).toBeEnabled({ timeout: 60000 });
    await this.submitButton.click();

    const confirmHeading = this.page.getByRole('heading', { name: /Are you sure/i });
    await expect(confirmHeading).toBeVisible({ timeout: 10000 });
    await this.page.getByRole('button', { name: 'Submit', exact: true }).last().click();
    await this.waitForPageReady();
  }

  async assertSubmissionSuccessful() {
    await expect(this.page.getByRole('heading', { name: /Submitted successfully/i })).toBeVisible({
      timeout: 30000,
    });
  }

  async assertAllSectionsSaved() {
    for (const sectionId of this.sectionHeaderIds) {
      const headerText = await this.getSectionHeaderText(sectionId);
      expect(headerText, `Expected section ${sectionId} to be saved`).toMatch(/Saved/i);
    }
  }
}

module.exports = { IntakeFormPage };
