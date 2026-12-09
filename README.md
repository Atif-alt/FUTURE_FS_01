# Mohammed Atifuddin — Portfolio

Premium developer portfolio for Mohammed Atifuddin, B.Tech CSE student at GITAM University, Hyderabad. Built with React, TypeScript, Tailwind CSS and Supabase.

## Features

- Modern dark/light theme with system-preference detection and persistence
- Fully responsive, mobile-first layout (mobile, tablet, desktop)
- Scroll-reveal animations with `prefers-reduced-motion` support
- SEO-friendly metadata, Open Graph tags and JSON-LD structured data
- Accessible: skip link, semantic HTML, labelled form fields, ARIA states
- Working contact form backed by a Supabase Edge Function with server-side validation and IP-based rate limiting

## Project Structure

```
src/
  App.tsx               # Page assembly: skip link, navbar, sections, footer
  data/portfolio.ts     # All content (profile, projects, experience, certs)
  lib/supabase.ts       # Supabase client singleton
  components/
    Shared.tsx          # Reveal (scroll animation), SectionHeading
    Navbar.tsx          # Sticky nav with theme toggle and mobile menu
    Hero.tsx            # Introduction with contact/social buttons
    About.tsx           # Bio
    Education.tsx       # GITAM University details
    Skills.tsx          # Grouped technical skills
    Projects.tsx        # Project cards with GitHub/live links
    Experience.tsx      # Internships timeline + certifications
    Contact.tsx         # Validated contact form -> edge function
    Footer.tsx          # Social links, copyright

supabase/
  functions/contact/index.ts  # Backend: validates and stores messages
  config.toml                 # Edge function configuration
```

## Contact Form: How It Works

1. The form validates input in the browser (required fields, email format, length limits).
2. On submit, it POSTs to the `contact` Supabase Edge Function.
3. The function re-validates everything server-side (never trust the client), applies a rate limit of 5 messages per 15 minutes per hashed IP (stored in the `contact_rate_limits` table), and inserts the message into the `contact_messages` table.
4. The UI shows a real success or error state based on the actual response — it never fakes a successful submission.

Messages are stored in the database. To read them, query the `contact_messages` table in the Supabase dashboard (only the service role can read them; the public can only write).

### Adding Email Notifications (Optional)

Messages are stored in the database today. To also receive an email per message, sign up at [resend.com](https://resend.com), verify your domain or use their test sender, then add a `RESEND_API_KEY` secret to the Supabase project (Dashboard → Edge Functions → Secrets). The hook point is marked in `supabase/functions/contact/index.ts`.

## Local Development

```bash
npm install
npm run dev
```

Environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are pre-configured in `.env`.

## Building & Deployment

```bash
npm run build    # outputs to dist/
npm run preview  # serve the production build locally
```

Deploy the `dist/` folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages). The Supabase project provides the backend; no server needed.

## Resume

Add the resume PDF at `public/resume.pdf` and flip the disabled resume button in `src/components/Hero.tsx` to a real `<a href="/resume.pdf" download>` link. Until a real resume is uploaded, the button is intentionally disabled rather than faking a download.

## Customizing Content

All text content lives in `src/data/portfolio.ts`. Edit projects, experience, skills or links there — no component changes needed.
