/**
 * framework/utils/ScreenshotHelper.js
 *
 * Centralizes screenshot capture so naming/location conventions stay
 * consistent (e.g. for attaching to CI reports or Slack failure alerts)
 * instead of every test file picking its own filename scheme.
 */

const path = require('path');

class ScreenshotHelper {
  /**
   * Captures a full-page screenshot for the given Playwright `page`,
   * named after the test and a timestamp, saved under /screenshots.
   */
  static async capture(page, testName) {
    const safeName = testName.replace(/[^a-z0-9-_]/gi, '_');
    const filename = `${safeName}_${Date.now()}.png`;
    const filePath = path.join(process.cwd(), 'screenshots', filename);
    await page.screenshot({ path: filePath, fullPage: true });
    return filePath;
  }

  /** Convenience helper to wire into Playwright's automatic failure capture. */
  static async captureOnFailure(page, testInfo) {
    if (testInfo.status !== testInfo.expectedStatus) {
      await ScreenshotHelper.capture(page, testInfo.title);
    }
  }
}

module.exports = ScreenshotHelper;
