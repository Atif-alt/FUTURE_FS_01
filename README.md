# Mohammed Atifuddin — Personal Professional Portfolio

A production-focused personal portfolio for Mohammed Atifuddin, a Computer Science and Engineering undergraduate at GITAM University, Hyderabad. The site presents verified education, skills, internships, projects and certifications, with a responsive interface and a real Supabase-backed contact workflow.

> Future Interns Full Stack Web Development Internship — Task 1

## Project overview

- **Name:** Mohammed Atifuddin
- **Focus:** Python development, backend engineering, full-stack development, AI/ML and data analytics
- **Education:** B.Tech Computer Science and Engineering, GITAM University, Hyderabad
- **CGPA:** 8.73 / 10
- **Expected graduation:** June 2027
- **Live URL:** TODO — add the verified deployment URL after publishing
- **Provided portfolio URL:** https://atif.app.orvisai.com (deployment status is not claimed here)

## Features

- Responsive mobile-first layout for phone, tablet and desktop
- Dark/light theme toggle with saved visitor preference
- Scroll-reveal motion with reduced-motion support
- Semantic sections for About, Education, Skills, Projects, Experience, Certifications and Contact
- Downloadable resume PDF from the hero section
- Working navigation, mobile menu, social links and project links
- Client-side and server-side contact form validation
- Supabase Edge Function contact endpoint with durable rate limiting
- Contact messages stored in a protected `contact_messages` table
- Optional Resend notification delivery with server-only credentials
- SEO title, description, keywords, author, theme color, Open Graph image, Twitter metadata and Person structured data
- Custom favicon and branded social preview image
- Accessible labels, focus states, skip link, status messages and error messages

## Technologies

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Supabase Database and Edge Functions
- Resend API integration (optional, server-side)

## Repository structure

```text
src/
  App.tsx
  components/
    About.tsx
    Contact.tsx
    Education.tsx
    Experience.tsx
    Footer.tsx
    Hero.tsx
    Navbar.tsx
    Projects.tsx
    Shared.tsx
    Skills.tsx
  data/portfolio.ts
  lib/supabase.ts
  index.css
  main.tsx
public/
  favicon.svg
  og-image.svg
  Mohammed_Atifuddin_Resume_Dec2026.pdf
screenshots/
  desktop.svg
  mobile.svg
supabase/
  functions/contact/index.ts
  migrations/
  config.toml
.env.example
```

## Installation

```bash
npm install
npm run build
npm run lint
npm run typecheck
```

For local development, use the repository's Vite development script:

```bash
npm run dev
```

## Environment variables

Copy `.env.example` to `.env` for local frontend development and replace the placeholder values with the Supabase project values. Never commit `.env` or any file containing real secrets.

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

The `VITE_` values are browser-safe Supabase connection values. Do not put the Supabase service-role key or Resend API key in a `VITE_` variable.

## Supabase setup

The contact workflow uses the hosted Supabase project and the deployed `contact` Edge Function.

### Database

The database contains:

- `contact_messages` — visitor name, email, subject, message, user agent and timestamps
- `contact_rate_limits` — hashed IP window counters used for abuse prevention

RLS is enabled. The public form can submit only the allowed message fields; the public cannot read, update or delete stored messages or rate-limit records. The Edge Function uses the service role only on the server to validate, store and rate-limit requests.

### Edge Function

The function is configured in `supabase/config.toml` with JWT verification disabled because it is a public contact form endpoint. Every response includes the required CORS headers, and all requests are validated again on the server.

The function returns an honest notification status after storing a message:

- `sent` — the message was stored and Resend accepted the notification
- `failed` — the message was stored but Resend rejected or could not deliver the notification
- `not_configured` — the message was stored but Resend settings are not present

## Resend email notifications

The integration is implemented in `supabase/functions/contact/index.ts` and uses the official Resend HTTP API from the Edge Function. No Resend key is included in the frontend or repository.

Add these as **Supabase Edge Function secrets**, not browser environment variables:

```text
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=Portfolio <hello@your-verified-domain.example>
CONTACT_NOTIFICATION_EMAIL=you@example.com
```

`RESEND_FROM_EMAIL` must be an approved sender in Resend. Visitor replies are routed through `reply_to`, so you can reply directly to the address submitted in the form. If these settings are absent, message storage continues to work and the visitor sees that email alerts are not configured; the UI never claims an alert was sent.

## Resume

The hero button downloads `public/Mohammed_Atifuddin_Resume_Dec2026.pdf`. Replace that file and update the path in `src/components/Hero.tsx` when a new resume version is ready.

## Verified project and social links

Only links supplied by the project owner are included:

- GitHub profile: https://github.com/Atif-alt
- LinkedIn profile: https://www.linkedin.com/in/atif-md-2700ab299/
- SupportPilot AI GitHub: https://github.com/Atif-alt/supportpilot-ai
- SupportPilot AI live demo: https://supportpilot-ai-bzex.onrender.com/
- Spam Email Classifier GitHub: https://github.com/Atif-alt/Spam-Email-Classifier

The remaining project cards intentionally have no repository links because no verified URLs were supplied. The portfolio also lists certifications from the supplied resume, but no public certificate URLs were provided, so it does not invent or link certificate destinations.

## Screenshots

### Desktop

![Desktop portfolio preview](./screenshots/desktop.svg)

### Mobile

![Mobile portfolio preview](./screenshots/mobile.svg)

## SEO and branding

- Custom `public/favicon.svg`
- Custom `public/og-image.svg`
- No Bolt or Vite default social images remain in the page metadata
- `index.html` contains the page title, description, Open Graph tags, Twitter tags and JSON-LD Person data

## Deployment

1. Build the site with `npm run build`.
2. Deploy the generated `dist/` directory to the chosen static host.
3. Make sure the static host serves files from the root so the resume and social preview image remain available.
4. Confirm the deployed URL and replace the TODO live URL in this README.
5. Confirm the Supabase Edge Function is deployed.
6. Add the Resend secrets only if inbox notifications are required.
7. Test the contact form from the deployed site and confirm the message appears in Supabase.

## Verification checklist

- `npm run build`
- `npm run lint`
- `npm run typecheck`
- Test each navbar anchor and the mobile menu
- Test GitHub, LinkedIn, SupportPilot AI and Spam Email Classifier links
- Test resume download
- Submit the contact form with empty fields, invalid email and valid data
- Confirm the valid submission is stored in Supabase
- Confirm notification status matches the actual Resend configuration
- Check desktop, tablet and mobile widths
