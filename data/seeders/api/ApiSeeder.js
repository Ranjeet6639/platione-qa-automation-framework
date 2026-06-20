/**
 * data/seeders/api/ApiSeeder.js
 *
 * Seeds test data by calling real API endpoints, rather than writing
 * directly to a database. Use this when a test needs data to exist
 * *through the same path the application itself would create it* -
 * which matters for fields the API computes server-side (timestamps,
 * generated IDs, default statuses) that a raw DB insert would miss or
 * have to fake.
 *
 * Relationship to DbSeeder:
 *  - ApiSeeder: slower, but exercises real validation - good for setting
 *    up a small number of records tests directly depend on.
 *  - DbSeeder: much faster, bypasses API validation - good for bulk
 *    background data (e.g. "500 unrelated contacts so pagination has
 *    something to paginate").
 *  A real suite uses both, choosing per-test based on what's being verified.
 */

const ContactApiClient = require('../../../framework/api/clients/ContactApiClient');
const ActionApiClient = require('../../../framework/api/clients/ActionApiClient');
const InteractionApiClient = require('../../../framework/api/clients/InteractionApiClient');
const AuthApiClient = require('../../../framework/api/clients/AuthApiClient');
const { getEnvConfig } = require('../../../framework/utils/EnvConfig');
const logger = require('../../../framework/utils/Logger');

const scenarios = require('../../scenarios');

class ApiSeeder {
  constructor() {
    this.authClient = new AuthApiClient();
    this.contactClient = new ContactApiClient();
    this.actionClient = new ActionApiClient();
    this.interactionClient = new InteractionApiClient();
    this._authenticated = false;
  }

  /** Logs in once and shares the resulting token across all clients. */
  async authenticate() {
    if (this._authenticated) return;
    const { credentials } = getEnvConfig();
    const response = await this.authClient.login(credentials.username, credentials.password);
    if (!response.ok) {
      throw new Error(`ApiSeeder failed to authenticate: ${JSON.stringify(response.body)}`);
    }
    const token = response.body.token;
    [this.contactClient, this.actionClient, this.interactionClient].forEach((c) => c.setAuthToken(token));
    this._authenticated = true;
    logger.info('ApiSeeder authenticated successfully');
  }

  /** Seeds a single contact and returns the created record (with real ID). */
  async seedContact(overrides = {}) {
    await this.authenticate();
    const ContactFactory = require('../../factories/ContactFactory');
    const payload = ContactFactory.build(overrides);
    const response = await this.contactClient.createContact(payload);
    if (!response.ok) throw new Error(`Failed to seed contact: ${JSON.stringify(response.body)}`);
    logger.debug(`Seeded contact id=${response.body.data.id}`);
    return response.body.data;
  }

  /** Seeds N contacts in one call - useful for list/pagination tests. */
  async seedContacts(count = 5, overrides = {}) {
    const results = [];
    for (let i = 0; i < count; i++) {
      results.push(await this.seedContact(overrides));
    }
    return results;
  }

  /** Seeds an action tied to a given (already-created) contact. */
  async seedAction(contactId, overrides = {}) {
    await this.authenticate();
    const ActionFactory = require('../../factories/ActionFactory');
    // contactId is applied LAST so it always wins, even if `overrides`
    // (e.g. a scenario template) already carries its own placeholder
    // contactId from before the real contact existed.
    const payload = ActionFactory.build({ ...overrides, contactId });
    const response = await this.actionClient.createAction(payload);
    if (!response.ok) throw new Error(`Failed to seed action: ${JSON.stringify(response.body)}`);
    return response.body.data;
  }

  /** Seeds an interaction tied to a given contact. */
  async seedInteraction(contactId, overrides = {}) {
    await this.authenticate();
    const InteractionFactory = require('../../factories/InteractionFactory');
    const payload = InteractionFactory.build({ ...overrides, contactId });
    const response = await this.interactionClient.logInteraction(payload);
    if (!response.ok) throw new Error(`Failed to seed interaction: ${JSON.stringify(response.body)}`);
    return response.body.data;
  }

  /**
   * Seeds a full Hot Lead scenario: contact (HOT) + planned call action +
   * a recent interaction. Returns the real, API-created records.
   */
  async seedHotLeadScenario() {
    const template = scenarios.hotLeadScenario();
    const contact = await this.seedContact(template.contact);
    const action = await this.seedAction(contact.id, template.pendingAction);
    const interaction = await this.seedInteraction(contact.id, template.recentInteraction);
    return { contact, action, interaction };
  }

  /** Seeds a Cold Lead scenario: contact (COLD) + one overdue action. */
  async seedColdLeadScenario() {
    const template = scenarios.coldLeadScenario();
    const contact = await this.seedContact(template.contact);
    const action = await this.seedAction(contact.id, template.overdueAction);
    return { contact, action };
  }

  /** Seeds two contacts representing a duplicate pair. */
  async seedDuplicateContactScenario() {
    const template = scenarios.duplicateContactScenario();
    const original = await this.seedContact(template.original);
    const duplicate = await this.seedContact(template.duplicate);
    return { original, duplicate };
  }

  /**
   * Seeds a Follow-up Scenario: contact -> completed initial action ->
   * planned follow-up action. Demonstrates how scenario *templates*
   * (which don't know IDs yet) get resolved once the contact is real.
   */
  async seedFollowUpScenario() {
    const template = scenarios.followUpScenario();
    const contact = await this.seedContact(template.contact);
    const initialAction = await this.seedAction(contact.id, template.initialAction);
    const followUpAction = await this.seedAction(contact.id, template.followUpAction);
    return { contact, initialAction, followUpAction };
  }

  /** Deletes a contact - exposed for test cleanup / teardown hooks. */
  async deleteContact(contactId) {
    await this.authenticate();
    return this.contactClient.deleteContact(contactId);
  }

  /** Wipes the mock server's in-memory store. QA-environment only. */
  async resetAll() {
    const { apiBaseUrl } = getEnvConfig();
    await fetch(`${apiBaseUrl}/__test__/reset`, { method: 'POST' });
    logger.info('ApiSeeder: mock data store reset');
  }
}

module.exports = ApiSeeder;
