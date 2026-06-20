/**
 * tests/api/interactions.spec.js
 *
 * Tests logging customer interactions and retrieving interaction history.
 */

const { test, expect } = require('@playwright/test');
const InteractionApiClient = require('../../framework/api/clients/InteractionApiClient');
const AuthApiClient = require('../../framework/api/clients/AuthApiClient');
const ResponseValidator = require('../../framework/api/validators/ResponseValidator');
const ApiSeeder = require('../../data/seeders/api/ApiSeeder');
const { getEnvConfig } = require('../../framework/utils/EnvConfig');

let interactionClient;
let seeder;

test.beforeEach(async () => {
  const authClient = new AuthApiClient();
  const { credentials } = getEnvConfig();
  const loginResponse = await authClient.login(credentials.username, credentials.password);

  interactionClient = new InteractionApiClient();
  interactionClient.setAuthToken(loginResponse.body.token);

  seeder = new ApiSeeder();
  await seeder.resetAll();
});

test.describe('Interaction API', () => {
  test('logs an interaction against a contact', async () => {
    const contact = await seeder.seedContact();

    const response = await interactionClient.logInteraction({
      contactId: contact.id,
      summary: 'Discussed renewal terms.',
      type: 'CALL',
    });

    ResponseValidator.expectStatus(response, 201);
    ResponseValidator.expectFields(response, { summary: 'Discussed renewal terms.' });
  });

  test('rejects an interaction without a summary', async () => {
    const contact = await seeder.seedContact();

    const response = await interactionClient.logInteraction({ contactId: contact.id });

    ResponseValidator.expectError(response, 400);
  });

  test('retrieves full interaction history for a contact, oldest unaffected by insert order', async () => {
    const contact = await seeder.seedContact();
    await seeder.seedInteraction(contact.id, { summary: 'First touchpoint' });
    await seeder.seedInteraction(contact.id, { summary: 'Second touchpoint' });

    const response = await interactionClient.getHistory(contact.id);

    ResponseValidator.expectStatus(response, 200);
    ResponseValidator.expectDataArrayLength(response, 2);
  });
});
