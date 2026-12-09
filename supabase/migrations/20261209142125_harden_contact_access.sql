/*
# Harden public access to contact tables

1. Purpose
- Keep the public contact form working through the Edge Function.
- Remove direct browser access to stored messages and durable rate-limit records.

2. Modified Tables
- `contact_messages`: anonymous and authenticated roles may INSERT only the visitor-provided fields.
  They may not SELECT, UPDATE or DELETE any stored message.
- `contact_rate_limits`: anonymous and authenticated roles receive no Data API privileges.

3. Security
- The deployed `contact` Edge Function uses the service role for controlled inserts, reads and rate-limit updates.
- RLS remains enabled on both tables.
- No secret values are added to source control or the browser bundle.

4. Notes
- This is intentionally a no-auth portfolio contact form.
- Supabase service role access remains server-only inside the Edge Function.
*/
REVOKE ALL ON contact_messages FROM anon, authenticated;
GRANT INSERT (name, email, subject, message, user_agent) ON contact_messages TO anon, authenticated;

REVOKE ALL ON contact_rate_limits FROM anon, authenticated;
