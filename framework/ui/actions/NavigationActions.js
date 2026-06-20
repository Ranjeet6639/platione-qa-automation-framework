/**
 * framework/ui/actions/NavigationActions.js
 *
 * Reusable navigation flows that move the user from one Page Object to
 * another. Kept separate from AuthActions because navigation and auth
 * are different concerns - a test might need "go to contacts" without
 * needing a fresh login if it's already authenticated in the same
 * session.
 */

const DashboardPage = require('../pages/DashboardPage');
const ContactsPage = require('../pages/ContactsPage');

class NavigationActions {
  /** Navigates from an already-loaded Dashboard to Contacts. */
  static async goToContactsFromDashboard(page) {
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goToContacts();
    return new ContactsPage(page);
  }

  /** Direct navigation to Contacts, bypassing the dashboard click-through. */
  static async goDirectlyToContacts(page) {
    const contactsPage = new ContactsPage(page);
    await contactsPage.open();
    return contactsPage;
  }
}

module.exports = NavigationActions;
