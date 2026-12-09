import { Github, Linkedin, Heart } from 'lucide-react';
import { profile, socials } from '@/data/portfolio';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 py-10 dark:border-slate-800">
      <div className="section-container flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-3">
          <a
            href={socials.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
          >
            <Github className="h-5 w-5" aria-hidden />
          </a>
          <a
            href={socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            className="text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
          >
            <Linkedin className="h-5 w-5" aria-hidden />
          </a>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          Designed & built by {profile.name}
          <Heart className="h-3.5 w-3.5 text-teal-500" aria-hidden />
        </p>
        <p className="font-mono text-xs text-slate-400 dark:text-slate-500">
          © {new Date().getFullYear()} {profile.name}
        </p>
      </div>
    </footer>
  );
}
