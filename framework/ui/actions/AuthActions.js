/**
 * framework/ui/actions/AuthActions.js
 *
 * "Common Actions" layer: composite flows that span multiple Page
 * Objects. Logging in isn't owned by LoginPage alone - it's a sequence
 * (open login -> fill -> submit -> land on dashboard) that almost every
 * UI test needs as a setup step. Putting it here means tests call
 * `AuthActions.loginAsQaEngineer(page)` once instead of repeating the
 * same four lines in every spec file.
 */

const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const { getEnvConfig } = require('../../utils/EnvConfig');

class AuthActions {
  /** Logs in with the QA environment's default credentials. */
  static async loginAsQaEngineer(page) {
    const { credentials } = getEnvConfig();
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(credentials.username, credentials.password);
    return new DashboardPage(page);
  }

  static async loginWith(page, username, password) {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(username, password);
    return loginPage;
  }
}

module.exports = AuthActions;
