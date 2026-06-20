/**
 * data/factories/InteractionFactory.js
 *
 * Generates "Interaction" records - the historical log entries shown in a
 * contact's "Customer Interaction History" (catchups, calls, meetings that
 * already happened). Distinct from ActionFactory: an Action is something
 * planned/tracked with a status lifecycle; an Interaction is a closed,
 * historical record purely for reference and reporting.
 */

const { faker } = require('@faker-js/faker');
const BaseFactory = require('./BaseFactory');

const INTERACTION_TYPES = ['CATCHUP', 'CALL', 'MEETING', 'EMAIL_THREAD', 'SUPPORT_QUERY'];

class InteractionFactory extends BaseFactory {
  build(overrides = {}) {
    const base = {
      contactId: overrides.contactId || faker.number.int({ min: 1, max: 1000 }),
      type: faker.helpers.arrayElement(INTERACTION_TYPES),
      summary: faker.lorem.sentence({ min: 6, max: 14 }),
      occurredAt: faker.date.recent({ days: 14 }).toISOString(),
      loggedBy: faker.person.fullName(),
    };

    return { ...base, ...overrides };
  }

  /** A chronological history (oldest -> newest) for a single contact. */
  buildHistory(contactId, count = 5) {
    return Array.from({ length: count }, (_, i) =>
      this.build({
        contactId,
        occurredAt: faker.date.recent({ days: 30 - i * 5 }).toISOString(),
      })
    ).sort((a, b) => new Date(a.occurredAt) - new Date(b.occurredAt));
  }
}

module.exports = new InteractionFactory();
module.exports.InteractionFactory = InteractionFactory;
