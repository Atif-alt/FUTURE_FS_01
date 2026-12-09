/*
# Create contact_rate_limits table for abuse prevention

1. New Tables
- `contact_rate_limits`
  - `ip_hash` (text, primary key) - SHA-256 hash of visitor IP + salt, never the raw IP
  - `window_start` (timestamptz, not null) - start of current rate-limit window
  - `count` (integer, not null) - submissions in the current window

2. Security
- Enable RLS, no policies: this table is only ever touched by the edge function via service_role,
  which bypasses RLS but still needs privileges.
- Grant all privileges to `service_role` only.

3. Notes
- Edge function instances do not share memory, so the rate limit must live in durable storage.
- IP is hashed because storing raw visitor IPs is unnecessary and a privacy risk.
*/
CREATE TABLE IF NOT EXISTS contact_rate_limits (
  ip_hash text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  count integer NOT NULL
);

ALTER TABLE contact_rate_limits ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON contact_rate_limits TO service_role;
