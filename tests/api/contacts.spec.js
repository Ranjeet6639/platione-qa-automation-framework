/**
 * tests/api/contacts.spec.js
 *
 * Tests the Contact API surface: create, read, update, delete, and
 * validation/negative cases. Demonstrates ContactRequestBuilder for
 * negative tests and ApiSeeder for setup, side by side.
 */

const { test, expect } = require('@playwright/test');
const ContactApiClient = require('../../framework/api/clients/ContactApiClient');
const AuthApiClient = require('../../framework/api/clients/AuthApiClient');
const ContactRequestBuilder = require('../../framework/api/builders/ContactRequestBuilder');
const ResponseValidator = require('../../framework/api/validators/ResponseValidator');
const ApiSeeder = require('../../data/seeders/api/ApiSeeder');
const { getEnvConfig } = require('../../framework/utils/EnvConfig');

let contactClient;
let seeder;

test.beforeEach(async () => {
  const authClient = new AuthApiClient();
  const { credentials } = getEnvConfig();
  const loginResponse = await authClient.login(credentials.username, credentials.password);

  contactClient = new ContactApiClient();
  contactClient.setAuthToken(loginResponse.body.token);

  seeder = new ApiSeeder();
  await seeder.resetAll();
});

test.describe('Contact API', () => {
  test('creates a contact with valid data', async () => {
    const payload = new ContactRequestBuilder().withName('Asha Rao').withPhone('+919876543210').build();

    const response = await contactClient.createContact(payload);

    ResponseValidator.expectStatus(response, 201);
    ResponseValidator.expectFields(response, { name: 'Asha Rao', phone: '+919876543210' });
    expect(response.body.data.id).toBeDefined();
  });

  test('rejects contact creation when phone is missing', async () => {
    const payload = new ContactRequestBuilder().withoutPhone().build();

    const response = await contactClient.createContact(payload);

    ResponseValidator.expectError(response, 400);
  });

  test('rejects contact creation when name is missing', async () => {
    const payload = new ContactRequestBuilder().withoutName().build();

    const response = await contactClient.createContact(payload);

    ResponseValidator.expectError(response, 400);
  });

  test('retrieves a contact by id', async () => {
    const seeded = await seeder.seedContact({ name: 'Karan Singh' });

    const response = await contactClient.getContact(seeded.id);

    ResponseValidator.expectStatus(response, 200);
    ResponseValidator.expectFields(response, { name: 'Karan Singh' });
  });

  test('returns 404 for a non-existent contact', async () => {
    const response = await contactClient.getContact(999999);

    ResponseValidator.expectStatus(response, 404);
  });

  test('updates an existing contact', async () => {
    const seeded = await seeder.seedContact({ leadStatus: 'NEW' });

    const response = await contactClient.updateContact(seeded.id, { leadStatus: 'HOT' });

    ResponseValidator.expectStatus(response, 200);
    ResponseValidator.expectFields(response, { leadStatus: 'HOT' });
  });

  test('deletes a contact', async () => {
    const seeded = await seeder.seedContact();

    const deleteResponse = await contactClient.deleteContact(seeded.id);
    ResponseValidator.expectStatus(deleteResponse, 204);

    const getResponse = await contactClient.getContact(seeded.id);
    ResponseValidator.expectStatus(getResponse, 404);
  });

  test('filters contacts by lead status', async () => {
    await seeder.seedContact({ leadStatus: 'HOT' });
    await seeder.seedContact({ leadStatus: 'HOT' });
    await seeder.seedContact({ leadStatus: 'COLD' });

    const response = await contactClient.listContacts({ leadStatus: 'HOT' });

    ResponseValidator.expectStatus(response, 200);
    ResponseValidator.expectDataArrayLength(response, 2);
  });
});
