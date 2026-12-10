/*
# Create contact_messages table for portfolio contact form

1. New Tables
- `contact_messages`
  - `id` (uuid, primary key, auto-generated)
  - `name` (text, not null) - visitor's name from the contact form
  - `email` (text, not null) - visitor's email for reply
  - `subject` (text, not null) - message subject line
  - `message` (text, not null) - the message body
  - `user_agent` (text, nullable) - browser info, useful for spam triage
  - `read` (boolean, default false) - lets Atif track which messages he has handled
  - `created_at` (timestamp with time zone, default now())

2. Security
- Enable RLS on `contact_messages`.
- Grant INSERT to `anon` and `authenticated` only: visitors submit messages without an account,
  and signed-in users (Atif) could also submit. SELECT/UPDATE/DELETE are intentionally NOT granted
  to anon/authenticated so the public cannot read other visitors' messages.
- Grant all needed privileges to `service_role` for the edge function backend.
- No policies yet beyond RLS enablement: with RLS enabled and no anon policy, the public can only
  write through the edge function (service_role), never read.

3. Notes
- Single-tenant portfolio, no sign-in system.
- Email notification setup (e.g. Resend) is documented in README; message storage works without it.
*/
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  user_agent text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON contact_messages TO service_role;
GRANT INSERT (name, email, subject, message, user_agent) ON contact_messages TO anon, authenticated;

DROP POLICY IF EXISTS "Only service role can read messages" ON contact_messages;
CREATE POLICY "Only service role can read messages"
ON contact_messages FOR SELECT
TO service_role
USING (true);
