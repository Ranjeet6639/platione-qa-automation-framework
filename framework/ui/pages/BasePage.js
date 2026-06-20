/**
 * framework/ui/pages/BasePage.js
 *
 * Every Page Object extends BasePage. Holds the Playwright `page` handle
 * and common conveniences (navigation, waiting) so individual page
 * objects only need to define their own selectors and page-specific
 * actions, not re-implement navigation/waiting boilerplate each time.
 */

const { getEnvConfig } = require('../../utils/EnvConfig');

class BasePage {
  constructor(page) {
    this.page = page;
    this.baseUrl = getEnvConfig().uiBaseUrl;
  }

  async goto(path = '') {
    await this.page.goto(`${this.baseUrl}${path}`);
  }

  async waitForVisible(selector) {
    await this.page.locator(selector).waitFor({ state: 'visible' });
  }
}

module.exports = BasePage;
