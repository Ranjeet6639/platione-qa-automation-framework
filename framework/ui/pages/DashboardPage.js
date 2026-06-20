/**
 * framework/ui/pages/DashboardPage.js
 *
 * Page Object for the post-login dashboard. Mostly a navigation hub in
 * this mock; in the real app this would expose widgets/summary cards too.
 */

const BasePage = require('./BasePage');

class DashboardPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-testid="dashboard-heading"]');
    this.contactsNavLink = page.locator('[data-testid="nav-contacts"]');
  }

  async goToContacts() {
    await this.contactsNavLink.click();
  }

  async isLoaded() {
    return this.heading.isVisible();
  }
}

module.exports = DashboardPage;
