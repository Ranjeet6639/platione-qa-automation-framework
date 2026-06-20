/**
 * tests/api/auth.spec.js
 *
 * Tests Platione's authentication endpoint via AuthApiClient.
 */

const { test, expect } = require('@playwright/test');
const AuthApiClient = require('../../framework/api/clients/AuthApiClient');
const ResponseValidator = require('../../framework/api/validators/ResponseValidator');
const { getEnvConfig } = require('../../framework/utils/EnvConfig');

test.describe('Auth API', () => {
  test('logs in successfully with valid credentials', async () => {
    const client = new AuthApiClient();
    const { credentials } = getEnvConfig();

    const response = await client.login(credentials.username, credentials.password);

    ResponseValidator.expectStatus(response, 200);
    expect(response.body).toHaveProperty('token');
    expect(response.body.user.username).toBe(credentials.username);
  });

  test('rejects invalid credentials with 401', async () => {
    const client = new AuthApiClient();

    const response = await client.login('wrong@platione.com', 'wrongpass');

    ResponseValidator.expectStatus(response, 401);
  });
});
