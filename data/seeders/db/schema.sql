-- data/seeders/db/schema.sql
--
-- Simplified schema mirroring Platione's MySQL structure, scoped to what's
-- needed for QA seeding (Contacts, Actions, Interactions). This is
-- intentionally smaller than the production schema - QA seeding only
-- needs enough structure to exercise the flows the assignment lists.
--
-- In a real onboarding, this file would be generated from (or kept in
-- sync with) the actual Spring Boot JPA entity definitions / Flyway
-- migrations, not hand-maintained separately.

CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  company TEXT,
  lead_status TEXT NOT NULL DEFAULT 'NEW',
  is_duplicate INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS actions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PLANNED',
  due_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (contact_id) REFERENCES contacts(id)
);

CREATE TABLE IF NOT EXISTS interactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  summary TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  FOREIGN KEY (contact_id) REFERENCES contacts(id)
);
