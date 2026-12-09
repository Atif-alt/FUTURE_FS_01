# Project memory

## Product intent & audience

- Personal portfolio for Mohammed Atifuddin, B.Tech CSE student at GITAM University, Hyderabad (2023–2027, CGPA 8.73), targeting recruiters/internship reviewers.
- Future Interns Full Stack Web Development internship Task 1; production-quality, demonstrable, owner-maintainable.
- Repo: FUTURE_FS_01. Old portfolio (atif.app.orvisai.com) was unreachable (404) at build time; content built solely from user-verified details and links.

## Brand personality & voice

- Professional, honest, no fabrication: no fake testimonials, stats, dates, URLs, credentials, or placeholder links; UI reflects real state (success/error shown only from actual results).
- Notification states are honest: sent, failed, or explicitly "not configured".

## Visual design & UX direction

- Premium developer portfolio: dark/light theme toggle with persisted preference, elegant typography, subtle scroll-reveal animations, accessible contrast.
- Mobile-first responsive layout (phone/tablet/desktop); verified via desktop/mobile screenshots in `screenshots/`.
- Sections: Hero (name, three roles, contact/social/resume download), About, Education (CGPA badge), grouped Technical Skills, Project cards, internship timeline + certifications, Contact form, Footer with LinkedIn/GitHub.
- Custom favicon, OG image (`public/og-image.svg`), SEO metadata; Bolt/Vite default branding removed.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Tailwind via Vite; reusable components; `@/` alias; lucide-react icons only (per `.bolt/prompt`).
- Contact form: Supabase backend — messages in RLS-protected `contact_messages` table, dual validation (client + edge function), durable rate-limiting table; verified: rejects invalid, stores valid, blocks public read/update/delete, RLS enabled.
- Resend email notifications added to the contact Edge Function, secure by design (server-only secrets); activation requires user-side secrets, so not yet configured.
- Verified links only: SupportPilot AI (GitHub + live demo), Spam Email Classifier (GitHub); no invented repo or certificate URLs — certifications added from resume without links.
- `.env.example` is safe (no secrets); `.gitignore` strengthened to exclude secrets.
- README expanded: overview, features, technologies, installation, env vars, Supabase + Resend setup, deployment, live URL placeholders.
- `npm run typecheck`, `npm run lint`, `npm run build` all pass.
- Resume resolved: user-supplied PDF wired into Hero download button.

## Open questions & assumptions

- Resend secrets (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_NOTIFICATION_EMAIL`) must be set by user to enable inbox delivery; until then form reports `not_configured`.
- No verified public certificate links supplied yet.
- LinkedIn scrape was rate-limited and the Render demo unreachable from this environment — their live availability not claimed; needs user confirmation.
- Exact internship dates/achievements remain unverified; descriptions kept factual.
- Old portfolio site may come back online later (possible content migration).