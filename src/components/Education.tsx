import { GraduationCap } from 'lucide-react';
import { education } from '@/data/portfolio';
import { Reveal, SectionHeading } from '@/components/Shared';

export default function Education() {
  return (
    <section id="education" className="py-24 sm:py-32">
      <div className="section-container">
        <Reveal>
          <SectionHeading eyebrow="02. Education" title="Academic Background" />
        </Reveal>
        <Reveal delay={100}>
          <div className="flex items-start gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-navy-900 sm:p-8">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
              <GraduationCap className="h-8 w-8" aria-hidden />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {education.university}
              </h3>
              <p className="mt-1 text-slate-600 dark:text-slate-400">
                {education.degree}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {education.period}
                </span>
                <span className="rounded-full bg-teal-50 px-3 py-1 font-mono text-sm font-semibold text-teal-700 dark:bg-teal-500/10 dark:text-teal-400">
                  CGPA {education.cgpa}
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
