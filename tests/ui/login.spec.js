/**
 * tests/ui/login.spec.js
 *
 * UI tests for the login flow, using Page Objects and AuthActions.
 */

const { test, expect } = require('@playwright/test');
const LoginPage = require('../../framework/ui/pages/LoginPage');
const AuthActions = require('../../framework/ui/actions/AuthActions');

test.describe('Login UI', () => {
  test('logs in successfully and lands on the dashboard', async ({ page }) => {
    const dashboardPage = await AuthActions.loginAsQaEngineer(page);

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(dashboardPage.heading).toBeVisible();
  });

  test('shows an error message for invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('wrong@platione.com', 'wrongpass');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});
