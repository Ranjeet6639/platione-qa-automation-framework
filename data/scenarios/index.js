/**
 * data/scenarios/index.js
 *
 * "Scenarios" sit one level above factories. A factory answers "give me a
 * realistic Contact" - a scenario answers "give me everything needed to
 * test hot-lead escalation end-to-end". Scenarios compose multiple
 * factories together so test authors can request a whole business
 * situation in one call instead of hand-wiring records together inside
 * every test file.
 *
 * This is the layer the assignment calls out explicitly:
 *   "Hot Lead", "Cold Lead", "Duplicate Contact", "Follow-up Scenario"
 *
 * Each scenario returns plain data (no API calls). Seeders are responsible
 * for actually persisting scenario output via API or DB.
 */

const ContactFactory = require('../factories/ContactFactory');
const ActionFactory = require('../factories/ActionFactory');
const InteractionFactory = require('../factories/InteractionFactory');

/**
 * A hot lead actively being chased: contact + an overdue call + a
 * just-completed interaction showing recent engagement.
 */
function hotLeadScenario(overrides = {}) {
  const contact = ContactFactory.buildHotLead(overrides);
  return {
    contact,
    pendingAction: ActionFactory.build({ type: 'CALL', status: 'PLANNED' }),
    recentInteraction: InteractionFactory.build({ type: 'CALL', summary: 'Strong interest expressed, requested pricing.' }),
  };
}

/**
 * A cold lead with stale history - no recent interactions, one missed
 * action long overdue. Useful for testing re-engagement campaigns or
 * "stale lead" filters/reports.
 */
function coldLeadScenario(overrides = {}) {
  const contact = ContactFactory.buildColdLead(overrides);
  return {
    contact,
    overdueAction: ActionFactory.buildOverdue({ type: 'EMAIL' }),
    history: InteractionFactory.buildHistory(0, 1), // single old touchpoint
  };
}

/**
 * Two contact records representing the same real person, to validate
 * Platione's duplicate-detection / merge-contact flows.
 */
function duplicateContactScenario(overrides = {}) {
  const [original, duplicate] = ContactFactory.buildDuplicatePair(overrides);
  return { original, duplicate };
}

/**
 * A complete follow-up lifecycle: contact -> initial outreach (completed)
 * -> scheduled follow-up (planned). Mirrors the assignment's explicit
 * "Follow-up Scenario" requirement.
 */
function followUpScenario(overrides = {}) {
  const contact = ContactFactory.build({ leadStatus: 'WARM', ...overrides });
  // contactId is only known after the contact is actually created via a
  // seeder, so scenario output here is a *template* - seeders fill in the
  // real contactId once the contact record exists. See ApiSeeder.seedFollowUpScenario.
  const actions = ActionFactory.buildFollowUpScenario(null);
  return { contact, ...actions };
}

/**
 * A newly converted customer: was a hot lead, now status=CUSTOMER, with
 * a closing interaction logged.
 */
function newCustomerScenario(overrides = {}) {
  const contact = ContactFactory.buildCustomer(overrides);
  return {
    contact,
    closingInteraction: InteractionFactory.build({
      type: 'MEETING',
      summary: 'Deal closed, contract signed.',
    }),
  };
}

/**
 * Edge case: contact record with minimum required fields only (no email,
 * no company) - exercises validation/optional-field handling.
 */
function minimalContactScenario(overrides = {}) {
  return {
    contact: {
      name: ContactFactory.build().name,
      phone: ContactFactory.build().phone,
      ...overrides,
    },
  };
}

module.exports = {
  hotLeadScenario,
  coldLeadScenario,
  duplicateContactScenario,
  followUpScenario,
  newCustomerScenario,
  minimalContactScenario,
};
