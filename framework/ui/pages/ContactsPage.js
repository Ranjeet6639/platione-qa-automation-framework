/**
 * framework/ui/pages/ContactsPage.js
 *
 * Page Object for the Contacts list/management screen. Delegates the
 * "add contact" form to a separate Component Object (AddContactForm)
 * rather than inlining its selectors here - see
 * framework/ui/components/AddContactForm.js for why.
 */

const BasePage = require('./BasePage');
const AddContactForm = require('../components/AddContactForm');

class ContactsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-testid="contacts-heading"]');
    this.addContactButton = page.locator('[data-testid="add-contact-button"]');
    this.tableBody = page.locator('[data-testid="contacts-table-body"]');
    this.contactRows = page.locator('[data-testid="contact-row"]');
    this.addContactForm = new AddContactForm(page);
  }

  async open() {
    await this.goto('/contacts');
  }

  async openAddContactForm() {
    await this.addContactButton.click();
  }

  async getContactRowCount() {
    return this.contactRows.count();
  }
}

module.exports = ContactsPage;
