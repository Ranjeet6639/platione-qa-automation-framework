/**
 * framework/api/validators/ResponseValidator.js
 *
 * Reusable assertion helpers for API responses, built on top of
 * Playwright's `expect`. Centralizing these means:
 *  - Status code + schema checks read the same way across every test file
 *  - When the API's error shape changes, one file is updated instead of
 *    every test that asserts on errors
 *
 * These wrap `expect` rather than replace it, so test authors can still
 * drop down to raw `expect()` for anything bespoke.
 */

const { expect } = require('@playwright/test');

class ResponseValidator {
  /** Asserts an exact HTTP status code. */
  static expectStatus(response, expectedStatus) {
    expect(response.status, `Expected status ${expectedStatus} but got ${response.status}. Body: ${JSON.stringify(response.body)}`).toBe(expectedStatus);
  }

  /** Asserts the response body has a `data` field containing an object. */
  static expectDataObject(response) {
    expect(response.body).toHaveProperty('data');
    expect(typeof response.body.data).toBe('object');
  }

  /** Asserts the response body's `data` array has the given length. */
  static expectDataArrayLength(response, length) {
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.length).toBe(length);
  }

  /** Asserts specific fields exist (and optionally match values) on response.body.data */
  static expectFields(response, fields) {
    const data = response.body.data;
    for (const [key, value] of Object.entries(fields)) {
      if (value === undefined) {
        expect(data).toHaveProperty(key);
      } else {
        expect(data[key]).toBe(value);
      }
    }
  }

  /** Asserts the response represents a validation/client error. */
  static expectError(response, expectedStatus = 400) {
    expect(response.status).toBe(expectedStatus);
    expect(response.body).toHaveProperty('error');
  }
}

module.exports = ResponseValidator;
