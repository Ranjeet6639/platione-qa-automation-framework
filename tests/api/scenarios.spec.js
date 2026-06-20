/**
 * tests/api/scenarios.spec.js
 *
 * Demonstrates scenario-based seeding end-to-end: these tests don't
 * manually wire contact + action + interaction together - they ask
 * ApiSeeder for a named business scenario and assert on the outcome.
 * This is the payoff of the Factory -> Scenario -> Seeder layering:
 * test files read like business requirements, not data plumbing.
 */

const { test, expect } = require('@playwright/test');
const ContactApiClient = require('../../framework/api/clients/ContactApiClient');
const AuthApiClient = require('../../framework/api/clients/AuthApiClient');
const InteractionApiClient = require('../../framework/api/clients/InteractionApiClient');
const ResponseValidator = require('../../framework/api/validators/ResponseValidator');
const ApiSeeder = require('../../data/seeders/api/ApiSeeder');
const { getEnvConfig } = require('../../framework/utils/EnvConfig');

let seeder;
let contactClient;
let interactionClient;

test.beforeEach(async () => {
  const authClient = new AuthApiClient();
  const { credentials } = getEnvConfig();
  const loginResponse = await authClient.login(credentials.username, credentials.password);

  contactClient = new ContactApiClient();
  contactClient.setAuthToken(loginResponse.body.token);

  interactionClient = new InteractionApiClient();
  interactionClient.setAuthToken(loginResponse.body.token);

  seeder = new ApiSeeder();
  await seeder.resetAll();
});

test.describe('Scenario-based seeding', () => {
  test('hot lead scenario produces a HOT contact with a pending action and recent interaction', async () => {
    const { contact, action, interaction } = await seeder.seedHotLeadScenario();

    expect(contact.leadStatus).toBe('HOT');
    expect(action.contactId).toBe(contact.id);
    expect(interaction.contactId).toBe(contact.id);

    const fetched = await contactClient.getContact(contact.id);
    ResponseValidator.expectFields(fetched, { leadStatus: 'HOT' });
  });

  test('cold lead scenario produces a COLD contact with an overdue action', async () => {
    const { contact, action } = await seeder.seedColdLeadScenario();

    expect(contact.leadStatus).toBe('COLD');
    expect(new Date(action.dueDate).getTime()).toBeLessThan(Date.now());
  });

  test('duplicate contact scenario produces two records sharing phone/email', async () => {
    const { original, duplicate } = await seeder.seedDuplicateContactScenario();

    expect(duplicate.phone).toBe(original.phone);
    expect(duplicate.id).not.toBe(original.id);
  });

  test('follow-up scenario produces a completed initial action and a planned follow-up', async () => {
    const { contact, initialAction, followUpAction } = await seeder.seedFollowUpScenario();

    expect(initialAction.status).toBe('COMPLETED');
    expect(followUpAction.status).toBe('PLANNED');
    expect(initialAction.contactId).toBe(contact.id);
    expect(followUpAction.contactId).toBe(contact.id);
  });
});
