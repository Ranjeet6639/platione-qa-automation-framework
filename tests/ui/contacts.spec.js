/**
 * tests/ui/contacts.spec.js
 *
 * UI tests for the Contacts page, using Page Objects, the AddContactForm
 * Component Object, and NavigationActions for cross-page flows.
 */

const { test, expect } = require('@playwright/test');
const AuthActions = require('../../framework/ui/actions/AuthActions');
const NavigationActions = require('../../framework/ui/actions/NavigationActions');
const ApiSeeder = require('../../data/seeders/api/ApiSeeder');

test.describe('Contacts UI', () => {
  test.beforeEach(async () => {
    const seeder = new ApiSeeder();
    await seeder.resetAll();
  });

  test('navigates from dashboard to contacts via the nav link', async ({ page }) => {
    await AuthActions.loginAsQaEngineer(page);
    const contactsPage = await NavigationActions.goToContactsFromDashboard(page);

    await expect(contactsPage.heading).toBeVisible();
  });

  test('displays seeded contacts in the contacts table', async ({ page }) => {
    const seeder = new ApiSeeder();
    await seeder.seedContact({ name: 'Meera Joshi' });
    await seeder.seedContact({ name: 'Dev Kapoor' });

    const contactsPage = await NavigationActions.goDirectlyToContacts(page);

    await expect(contactsPage.contactRows).toHaveCount(2);
  });

  test('opens the add-contact form when the add button is clicked', async ({ page }) => {
    const contactsPage = await NavigationActions.goDirectlyToContacts(page);

    await contactsPage.openAddContactForm();

    await expect(contactsPage.addContactForm.nameInput).toBeVisible();
    await expect(contactsPage.addContactForm.phoneInput).toBeVisible();
  });
});
