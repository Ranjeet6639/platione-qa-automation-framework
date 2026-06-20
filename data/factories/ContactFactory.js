/**
 * data/factories/ContactFactory.js
 *
 * Generates Contact records. A "Contact" in Platione can represent a Lead
 * or an existing Customer depending on `leadStatus`, so this single factory
 * covers both rather than splitting into ContactFactory/LeadFactory/
 * CustomerFactory - they share the same shape and only differ in status.
 */

const { faker } = require('@faker-js/faker');
const BaseFactory = require('./BaseFactory');

const LEAD_STATUSES = ['NEW', 'WARM', 'HOT', 'COLD', 'CUSTOMER'];

class ContactFactory extends BaseFactory {
  build(overrides = {}) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    const base = {
      name: `${firstName} ${lastName}`,
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      phone: faker.phone.number('+91 9#######0'),
      company: faker.company.name(),
      designation: faker.person.jobTitle(),
      leadStatus: faker.helpers.arrayElement(LEAD_STATUSES),
      source: faker.helpers.arrayElement(['REFERRAL', 'WEBSITE', 'COLD_CALL', 'EVENT', 'SOCIAL_MEDIA']),
      isDuplicate: false,
      city: faker.location.city(),
      createdAt: faker.date.recent({ days: 30 }).toISOString(),
    };

    return { ...base, ...overrides };
  }

  /** A contact already classified as a high-priority hot lead. */
  buildHotLead(overrides = {}) {
    return this.build({ leadStatus: 'HOT', source: 'REFERRAL', ...overrides });
  }

  /** A contact that has gone cold - useful for re-engagement test flows. */
  buildColdLead(overrides = {}) {
    return this.build({
      leadStatus: 'COLD',
      createdAt: faker.date.past({ years: 1 }).toISOString(),
      ...overrides,
    });
  }

  /** A contact already converted into a paying customer. */
  buildCustomer(overrides = {}) {
    return this.build({ leadStatus: 'CUSTOMER', ...overrides });
  }

  /**
   * Builds a pair of contacts that are duplicates of each other (same
   * phone, slightly different name spelling) - used to test Platione's
   * duplicate-detection / merge logic.
   */
  buildDuplicatePair(overrides = {}) {
    const original = this.build({ isDuplicate: false, ...overrides });
    const duplicate = this.build({
      ...overrides,
      name: original.name.toUpperCase(),
      phone: original.phone,
      email: original.email,
      isDuplicate: true,
    });
    return [original, duplicate];
  }
}

module.exports = new ContactFactory();
module.exports.ContactFactory = ContactFactory;
