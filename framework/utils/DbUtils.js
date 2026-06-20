/**
 * framework/utils/DbUtils.js
 *
 * Thin convenience wrapper around DbSeeder for tests that need to assert
 * directly against database state (rather than through the API) - e.g.
 * "the API returned 201, but did the row actually land in the DB with
 * the right values?" This is a common, deliberate pattern: API tests
 * check the contract; DB assertions check the persistence actually happened.
 */

const DbSeeder = require('../../data/seeders/db/DbSeeder');

let sharedSeeder = null;

async function getDb() {
  if (!sharedSeeder) {
    sharedSeeder = new DbSeeder();
    await sharedSeeder.init();
  }
  return sharedSeeder;
}

async function resetDb() {
  const db = await getDb();
  db.reset();
}

module.exports = { getDb, resetDb };
