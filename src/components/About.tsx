import { User } from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/Shared';

export default function About() {
  return (
    <section id="about" className="py-24 sm:py-32">
      <div className="section-container">
        <Reveal>
          <SectionHeading eyebrow="01. About Me" title="A bit about who I am" />
        </Reveal>
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-start">
          <Reveal delay={100}>
            <div className="space-y-4 text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
              <p>
                I am a Computer Science student at GITAM University, Hyderabad
                (Class of 2027), with a strong interest in how software works
                end to end — particularly on the backend, where APIs, databases
                and business logic come together.
              </p>
              <p>
                Most of my work lives in the Python ecosystem: building REST
                services with FastAPI, exploring machine learning with
                scikit-learn, and increasingly bringing AI features into full
                stack applications. On the frontend, I work with HTML, CSS and
                JavaScript, and I am growing my React skills.
              </p>
              <p>
                Outside of coursework, I learn by building: support tools, ML
                classifiers and AI assistants, all documented in public
                repositories on GitHub.
              </p>
            </div>
          </Reveal>
          <Reveal delay={200}>
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-navy-900 md:w-64">
              <div className="text-center">
                <div className="mx-auto rounded-xl bg-teal-50 p-4 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                  <User className="h-12 w-12" aria-hidden />
                </div>
                <p className="mt-4 font-display font-semibold text-slate-900 dark:text-white">
                  Backend-first mindset
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  with a growing full stack and AI toolkit
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
