/**
 * data/seeders/api/runSeeder.js
 *
 * Standalone CLI entry point: `npm run seed:api`
 * Lets a developer seed the running mock server with a representative
 * spread of data without writing/running an actual test file - handy for
 * manually poking around the UI with realistic data already in place.
 *
 * Requires the mock server to be running: `npm run mock:server`
 */

const ApiSeeder = require('./ApiSeeder');
const logger = require('../../../framework/utils/Logger');

async function main() {
  const seeder = new ApiSeeder();

  logger.info('Resetting existing data...');
  await seeder.resetAll();

  logger.info('Seeding hot lead scenario...');
  await seeder.seedHotLeadScenario();

  logger.info('Seeding cold lead scenario...');
  await seeder.seedColdLeadScenario();

  logger.info('Seeding duplicate contact scenario...');
  await seeder.seedDuplicateContactScenario();

  logger.info('Seeding follow-up scenario...');
  await seeder.seedFollowUpScenario();

  logger.info('Seeding 5 additional baseline contacts...');
  await seeder.seedContacts(5);

  logger.info('Seeding complete.');
}

main().catch((err) => {
  logger.error(`Seeding failed: ${err.message}`);
  process.exit(1);
});
