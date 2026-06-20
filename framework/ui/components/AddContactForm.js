/**
 * framework/ui/components/AddContactForm.js
 *
 * Component Object for the "Add Contact" form. Modeled separately from
 * ContactsPage because this form is reusable UI - if Platione later
 * surfaces the same "add contact" widget inside a modal on the
 * Dashboard or inside a Lead detail screen, this component gets reused
 * as-is rather than copy-pasted into a new Page Object.
 *
 * This is the Page Object Model + Component Object pattern combined:
 * Pages own page-level layout/navigation; Components own reusable widgets
 * that may appear on more than one page.
 */

class AddContactForm {
  constructor(page) {
    this.page = page;
    this.nameInput = page.locator('[data-testid="contact-name-input"]');
    this.phoneInput = page.locator('[data-testid="contact-phone-input"]');
    this.saveButton = page.locator('[data-testid="save-contact-button"]');
  }

  async fillAndSave({ name, phone }) {
    await this.nameInput.fill(name);
    await this.phoneInput.fill(phone);
    await this.saveButton.click();
  }
}

module.exports = AddContactForm;
