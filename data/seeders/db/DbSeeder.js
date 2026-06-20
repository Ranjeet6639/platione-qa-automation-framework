/**
 * data/seeders/db/DbSeeder.js
 *
 * Seeds data directly into a database, bypassing API validation - much
 * faster than ApiSeeder, ideal for bulk/background data.
 *
 * Implementation note: we use `sql.js` (pure WebAssembly SQLite) instead
 * of a native SQLite binding. This is a deliberate, pragmatic choice for
 * an assignment/demo context: it requires zero native compilation, runs
 * identically on any machine/CI runner, and still exercises real SQL
 * (schema.sql, real INSERTs, real constraints). In a production Platione
 * setup this class would instead connect to the real MySQL instance via
 * a driver like `mysql2`, but the *shape* of this class - schema loading,
 * factory-driven bulk insert, scenario-based insert, reset - stays the
 * same regardless of which database engine sits underneath it. Swapping
 * the engine is a constructor-level change, not a redesign.
 */

const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const ContactFactory = require('../../factories/ContactFactory');
const ActionFactory = require('../../factories/ActionFactory');
const InteractionFactory = require('../../factories/InteractionFactory');
const logger = require('../../../framework/utils/Logger');

class DbSeeder {
  constructor() {
    this.db = null;
  }

  /** Initializes an in-memory SQLite DB and applies schema.sql. */
  async init() {
    const SQL = await initSqlJs();
    this.db = new SQL.Database();
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    this.db.run(schema);
    logger.info('DbSeeder: schema applied');
  }

  /** Runs the static, deterministic baseline seed file. */
  applyBaselineSeed() {
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed_baseline.sql'), 'utf-8');
    this.db.run(seedSql);
    logger.info('DbSeeder: baseline seed applied');
  }

  /** Inserts a single factory-generated contact, returns its new ID. */
  insertContact(overrides = {}) {
    const c = ContactFactory.build(overrides);
    this.db.run(
      `INSERT INTO contacts (name, email, phone, company, lead_status, is_duplicate, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [c.name, c.email, c.phone, c.company, c.leadStatus, c.isDuplicate ? 1 : 0, c.createdAt]
    );
    return this.db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];
  }

  /** Bulk-inserts N contacts - this is the "500 tests" scale path. */
  insertContacts(count, overrides = {}) {
    const ids = [];
    for (let i = 0; i < count; i++) ids.push(this.insertContact(overrides));
    logger.info(`DbSeeder: bulk-inserted ${count} contacts`);
    return ids;
  }

  insertAction(contactId, overrides = {}) {
    const a = ActionFactory.build({ contactId, ...overrides });
    this.db.run(
      `INSERT INTO actions (contact_id, type, status, due_date, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [a.contactId, a.type, a.status, a.dueDate, a.notes, a.createdAt]
    );
    return this.db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];
  }

  insertInteraction(contactId, overrides = {}) {
    const i = InteractionFactory.build({ contactId, ...overrides });
    this.db.run(
      `INSERT INTO interactions (contact_id, type, summary, occurred_at)
       VALUES (?, ?, ?, ?)`,
      [i.contactId, i.type, i.summary, i.occurredAt]
    );
    return this.db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];
  }

  /** Runs an arbitrary SELECT and returns rows as plain objects. */
  query(sql, params = []) {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
  }

  /** Drops all rows from every table - used between independent test runs. */
  reset() {
    this.db.run('DELETE FROM interactions; DELETE FROM actions; DELETE FROM contacts;');
    logger.info('DbSeeder: all tables truncated');
  }

  close() {
    this.db?.close();
  }
}

module.exports = DbSeeder;

// Allow `npm run seed:db` to run this as a standalone script for local dev.
if (require.main === module) {
  (async () => {
    const seeder = new DbSeeder();
    await seeder.init();
    seeder.applyBaselineSeed();
    seeder.insertContacts(10);
    const rows = seeder.query('SELECT * FROM contacts');
    logger.info(`DbSeeder demo run complete. Total contacts: ${rows.length}`);
    seeder.close();
  })().catch((err) => {
    logger.error(`DbSeeder demo run failed: ${err.message}`);
    process.exit(1);
  });
}
