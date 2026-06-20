/**
 * tests/api/actions.spec.js
 *
 * Tests follow-up Action creation and status transitions.
 */

const { test, expect } = require('@playwright/test');
const ActionApiClient = require('../../framework/api/clients/ActionApiClient');
const AuthApiClient = require('../../framework/api/clients/AuthApiClient');
const ResponseValidator = require('../../framework/api/validators/ResponseValidator');
const ApiSeeder = require('../../data/seeders/api/ApiSeeder');
const { getEnvConfig } = require('../../framework/utils/EnvConfig');

let actionClient;
let seeder;

test.beforeEach(async () => {
  const authClient = new AuthApiClient();
  const { credentials } = getEnvConfig();
  const loginResponse = await authClient.login(credentials.username, credentials.password);

  actionClient = new ActionApiClient();
  actionClient.setAuthToken(loginResponse.body.token);

  seeder = new ApiSeeder();
  await seeder.resetAll();
});

test.describe('Action API', () => {
  test('creates a planned action for a contact', async () => {
    const contact = await seeder.seedContact();

    const response = await actionClient.createAction({
      contactId: contact.id,
      type: 'CALL',
      dueDate: '2026-07-01T10:00:00Z',
    });

    ResponseValidator.expectStatus(response, 201);
    ResponseValidator.expectFields(response, { status: 'PLANNED', type: 'CALL' });
  });

  test('rejects an action without a contactId', async () => {
    const response = await actionClient.createAction({ type: 'CALL' });

    ResponseValidator.expectError(response, 400);
  });

  test('transitions an action status from PLANNED to COMPLETED', async () => {
    const contact = await seeder.seedContact();
    const action = await seeder.seedAction(contact.id);

    const response = await actionClient.updateStatus(action.id, 'COMPLETED');

    ResponseValidator.expectStatus(response, 200);
    ResponseValidator.expectFields(response, { status: 'COMPLETED' });
  });

  test('rejects an invalid status value', async () => {
    const contact = await seeder.seedContact();
    const action = await seeder.seedAction(contact.id);

    const response = await actionClient.updateStatus(action.id, 'NOT_A_REAL_STATUS');

    ResponseValidator.expectError(response, 400);
  });
});
