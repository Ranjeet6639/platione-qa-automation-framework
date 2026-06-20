/**
 * framework/ui/pages/LoginPage.js
 *
 * Page Object for the login screen. Selectors are defined once here;
 * if Platione's Angular app restructures the login form, this is the
 * only file that needs touching - tests calling loginPage.login(...)
 * are unaffected.
 *
 * Uses data-testid attributes exclusively (never CSS classes or text
 * content) for selector stability - this is a deliberate framework
 * convention, documented in README "Design Decisions".
 */

const BasePage = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.usernameInput = page.locator('[data-testid="username-input"]');
    this.passwordInput = page.locator('[data-testid="password-input"]');
    this.loginButton = page.locator('[data-testid="login-button"]');
    this.errorMessage = page.locator('[data-testid="login-error"]');
  }

  async open() {
    await this.goto('/login');
  }

  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async isErrorVisible() {
    return this.errorMessage.isVisible();
  }
}

module.exports = LoginPage;
