import { ArrowRight, Download, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { profile, socials } from '@/data/portfolio';
import { Reveal } from '@/components/Shared';

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden pt-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,right,rgba(20,184,166,0.12),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(14,165,233,0.10),transparent_50%)]"
      />
      <div className="section-container relative">
        <Reveal>
          <p className="font-mono text-teal-600 dark:text-teal-400">
            Hi, my name is
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
            {profile.name}
          </h1>
          <p className="mt-4 font-display text-2xl font-semibold text-slate-600 dark:text-slate-300 sm:text-3xl">
            {profile.roles.join('  ·  ')}
          </p>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
            {profile.intro}
          </p>
          <div className="mt-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <MapPin className="h-4 w-4" aria-hidden />
            <span>{profile.location}</span>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-teal-500 hover:shadow-lg hover:shadow-teal-600/25"
            >
              Get in Touch
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            <a
              href="/Mohammed_Atifuddin_Resume_Dec2026.pdf"
              download
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition-all hover:border-teal-500 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <Download className="h-4 w-4" aria-hidden />
              Download Resume
            </a>
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="rounded-lg border border-slate-300 p-3 text-slate-600 transition-colors hover:border-teal-500 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <Github className="h-5 w-5" aria-hidden />
            </a>
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="rounded-lg border border-slate-300 p-3 text-slate-600 transition-colors hover:border-teal-500 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <Linkedin className="h-5 w-5" aria-hidden />
            </a>
            <a
              href="#contact"
              aria-label="Go to contact form"
              className="rounded-lg border border-slate-300 p-3 text-slate-600 transition-colors hover:border-teal-500 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <Mail className="h-5 w-5" aria-hidden />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
