/**
 * framework/api/builders/ContactRequestBuilder.js
 *
 * Fluent builder for constructing Contact API request payloads.
 *
 * Why this exists alongside ContactFactory:
 *  - ContactFactory produces realistic, *valid* business data for general use.
 *  - RequestBuilder is specifically for shaping API *request payloads*,
 *    including deliberately invalid/partial ones, for negative testing
 *    (e.g. "build a contact request missing the phone field" to assert
 *    a 400 response). Mixing that responsibility into the factory would
 *    make ContactFactory's output unpredictable for everyone else.
 *
 * Usage:
 *   new ContactRequestBuilder().withName('Asha Rao').withoutPhone().build()
 */

const ContactFactory = require('../../../data/factories/ContactFactory');

class ContactRequestBuilder {
  constructor() {
    this._payload = ContactFactory.build();
  }

  withName(name) {
    this._payload.name = name;
    return this;
  }

  withPhone(phone) {
    this._payload.phone = phone;
    return this;
  }

  withLeadStatus(status) {
    this._payload.leadStatus = status;
    return this;
  }

  withoutPhone() {
    delete this._payload.phone;
    return this;
  }

  withoutName() {
    delete this._payload.name;
    return this;
  }

  withInvalidEmail() {
    this._payload.email = 'not-an-email';
    return this;
  }

  build() {
    return { ...this._payload };
  }
}

module.exports = ContactRequestBuilder;
