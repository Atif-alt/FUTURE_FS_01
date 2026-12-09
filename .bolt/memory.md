# Project memory

## Product intent & audience

- Personal portfolio for Mohammed Atifuddin, B.Tech CSE student at GITAM University, Hyderabad (2023–2027, CGPA 8.73), targeting recruiters/internship reviewers.
- Built as Future Interns Full Stack Web Development internship Task 1; must be production-quality, demonstrable, and maintainable by the owner.
- Existing portfolio (atif.app.orvisai.com) was unreachable (404) at build time; content built solely from user-verified details and links.

## Brand personality & voice

- Professional, honest, no fabrication: no fake testimonials, stats, dates, or placeholder links.
- Facts-only tone; UI reflects real state (e.g., success/error shown only from actual results).

## Visual design & UX direction

- Premium developer portfolio: dark/light theme toggle with persisted visitor preference, elegant typography, subtle scroll-reveal animations, professional colors, accessible contrast.
- Mobile-first responsive layout (phone/tablet/desktop).
- Sections: Hero (name, three roles, contact/social/resume buttons), About, Education (CGPA badge), grouped Technical Skills, Project cards, internship timeline + certifications, Contact form, Footer with LinkedIn/GitHub.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Tailwind; clean reusable components; `@/` path alias (per `.bolt/prompt`); lucide-react icons only.
- SEO: semantic HTML, page title, meta descriptions.
- Contact form: real backend via Supabase — messages stored in protected `contact_messages` table, dual validation (client + edge function), durable rate-limiting table (edge instances don't share memory); UI shows genuine success/error based on actual result.
- Project links only where verified: SupportPilot AI (GitHub + live demo), Spam Email Classifier (GitHub); no invented repo URLs for other projects.
- Social links: LinkedIn and GitHub as provided by user.
- Email notification delivery to inbox is documented as optional in README but not yet configured.
- Resume: user uploaded `Mohammed_Atifuddin_Resume_Dec2026.pdf`; Hero "Download Resume" button now downloads it directly (no longer disabled). README setup instructions updated to reference this file.

## Open questions & assumptions

- Resume is now resolved — file provided and wired into the Hero download button.
- Optional email notifications (e.g., via email service) still need configuration for inbox delivery.
- Internship descriptions kept factual; exact dates/achievements were not available from user.
- Whether the old portfolio site will come back online (content migration possible later).