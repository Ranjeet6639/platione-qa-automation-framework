/**
 * data/factories/BaseFactory.js
 *
 * Every factory in this framework extends BaseFactory. This guarantees a
 * consistent contract across all data types (Contact, Action, Interaction,
 * etc.) so test authors only need to learn the pattern once.
 *
 * Design decisions:
 *  - `build()`   -> returns a plain JS object (no side effects, no I/O).
 *                   Use this when you just need data shaped correctly,
 *                   e.g. for assertions or request payloads.
 *  - `buildList()` -> returns an array of `n` built objects, each unique.
 *  - `withOverrides()` -> merges custom fields into a single build, so
 *                   tests can say "give me a contact but force leadStatus
 *                   to HOT" without re-specifying every other field.
 *
 * Factories never call APIs or touch the DB directly - that responsibility
 * belongs to the Seeders (ApiSeeder / DbSeeder), which consume factory
 * output. This separation is what lets the same factory be reused for
 * API seeding, DB seeding, or pure in-memory assertions.
 */

class BaseFactory {
  /**
   * Subclasses must implement this and return a single plain object.
   */
  build(overrides = {}) {
    throw new Error('build() must be implemented by subclass');
  }

  /**
   * Build N records. Each call to build() should produce unique data
   * (backed by faker), so duplicates are intentional only when a
   * scenario explicitly asks for them (see DuplicateContactScenario).
   */
  buildList(count = 1, overrides = {}) {
    return Array.from({ length: count }, () => this.build(overrides));
  }

  /**
   * Sugar for readability in test code:
   *   ContactFactory.withOverrides({ leadStatus: 'HOT' })
   * Identical to build(overrides) but reads better at call sites that
   * are explicitly about customization.
   */
  withOverrides(overrides = {}) {
    return this.build(overrides);
  }
}

module.exports = BaseFactory;
