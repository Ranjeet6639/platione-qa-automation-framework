/**
 * data/factories/ActionFactory.js
 *
 * Generates "Action" records - planned or completed follow-ups against a
 * Contact (call, email, meeting). Covers both "Planned Action" and
 * "Completed Interaction" scenarios from the assignment brief, since a
 * Completed Interaction is really just an Action with status=COMPLETED
 * plus an outcome note.
 */

const { faker } = require('@faker-js/faker');
const BaseFactory = require('./BaseFactory');

const ACTION_TYPES = ['CALL', 'EMAIL', 'MEETING', 'WHATSAPP', 'SITE_VISIT'];

class ActionFactory extends BaseFactory {
  build(overrides = {}) {
    const base = {
      contactId: overrides.contactId || faker.number.int({ min: 1, max: 1000 }),
      type: faker.helpers.arrayElement(ACTION_TYPES),
      status: 'PLANNED',
      dueDate: faker.date.soon({ days: 7 }).toISOString(),
      notes: faker.lorem.sentence(),
      createdAt: faker.date.recent({ days: 5 }).toISOString(),
    };

    return { ...base, ...overrides };
  }

  /** A follow-up that's already been carried out, with an outcome. */
  buildCompleted(overrides = {}) {
    return this.build({
      status: 'COMPLETED',
      completedAt: faker.date.recent({ days: 2 }).toISOString(),
      outcome: faker.helpers.arrayElement(['INTERESTED', 'NOT_INTERESTED', 'CALLBACK_REQUESTED', 'CONVERTED']),
      ...overrides,
    });
  }

  /** A follow-up that was due but never actioned - tests overdue logic. */
  buildOverdue(overrides = {}) {
    return this.build({
      status: 'PLANNED',
      dueDate: faker.date.past({ years: 0.05 }).toISOString(), // ~18 days ago
      ...overrides,
    });
  }

  /** A full follow-up scenario: contact + an initial action + an outcome action. */
  buildFollowUpScenario(contactId, overrides = {}) {
    return {
      initialAction: this.build({ contactId, type: 'CALL', status: 'COMPLETED', ...overrides }),
      followUpAction: this.build({ contactId, type: 'EMAIL', status: 'PLANNED', ...overrides }),
    };
  }
}

module.exports = new ActionFactory();
module.exports.ActionFactory = ActionFactory;
