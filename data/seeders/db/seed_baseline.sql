-- data/seeders/db/seed_baseline.sql
--
-- Migration-based seed file: hand-written, static, deterministic baseline
-- data for scenarios where you want the *exact same* records every time
-- (e.g. demo environments, or tests asserting on specific known IDs).
--
-- This complements DbSeeder.js, which generates *dynamic* faker-backed
-- data programmatically. Use this file when determinism matters more
-- than realism/variety; use DbSeeder.js when you need volume or
-- randomized edge cases.

INSERT INTO contacts (name, email, phone, company, lead_status, is_duplicate, created_at) VALUES
  ('Aarav Mehta', 'aarav.mehta@example.com', '+919812340001', 'Mehta Textiles', 'HOT', 0, '2026-06-01T10:00:00Z'),
  ('Priya Sharma', 'priya.sharma@example.com', '+919812340002', 'Sharma Logistics', 'WARM', 0, '2026-06-02T10:00:00Z'),
  ('Rohit Verma', 'rohit.verma@example.com', '+919812340003', 'Verma Pharma', 'COLD', 0, '2026-05-15T10:00:00Z'),
  ('Sneha Iyer', 'sneha.iyer@example.com', '+919812340004', 'Iyer Exports', 'CUSTOMER', 0, '2026-04-20T10:00:00Z'),
  ('Vikram Nair', 'vikram.nair@example.com', '+919812340005', 'Nair Consulting', 'NEW', 0, '2026-06-10T10:00:00Z');

INSERT INTO actions (contact_id, type, status, due_date, notes, created_at) VALUES
  (1, 'CALL', 'PLANNED', '2026-06-22T10:00:00Z', 'Discuss bulk order pricing', '2026-06-19T09:00:00Z'),
  (2, 'EMAIL', 'PLANNED', '2026-06-25T10:00:00Z', 'Send proposal document', '2026-06-19T09:00:00Z'),
  (3, 'CALL', 'MISSED', '2026-06-05T10:00:00Z', 'Re-engagement attempt', '2026-06-01T09:00:00Z');

INSERT INTO interactions (contact_id, type, summary, occurred_at) VALUES
  (1, 'CALL', 'Strong interest expressed, requested pricing details.', '2026-06-18T15:30:00Z'),
  (4, 'MEETING', 'Contract signed, onboarding scheduled.', '2026-04-20T12:00:00Z');
