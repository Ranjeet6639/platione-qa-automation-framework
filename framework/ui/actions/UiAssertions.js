/**
 * framework/ui/actions/UiAssertions.js
 *
 * Reusable UI assertion helpers, mirroring what ResponseValidator does
 * for the API layer. Keeps spec files declarative ("assert dashboard
 * loaded") instead of repeating low-level Playwright expect() calls
 * everywhere.
 */

const { expect } = require('@playwright/test');

class UiAssertions {
  static async expectVisible(locator) {
    await expect(locator).toBeVisible();
  }

  static async expectHidden(locator) {
    await expect(locator).toBeHidden();
  }

  static async expectCount(locator, count) {
    await expect(locator).toHaveCount(count);
  }

  static async expectUrlContains(page, substring) {
    await expect(page).toHaveURL(new RegExp(substring));
  }
}

module.exports = UiAssertions;
