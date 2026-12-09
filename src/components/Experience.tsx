import { Briefcase, Award, BadgeCheck } from 'lucide-react';
import { experience, certifications } from '@/data/portfolio';
import { Reveal, SectionHeading } from '@/components/Shared';

export default function Experience() {
  return (
    <section id="experience" className="py-24 sm:py-32">
      <div className="section-container">
        <Reveal>
          <SectionHeading eyebrow="05. Experience" title="Where I've Worked" />
        </Reveal>

        <ol className="relative space-y-8 border-l border-slate-200 pl-6 dark:border-slate-800">
          {experience.map((job, i) => (
            <li key={job.org}>
              <Reveal delay={i * 80}>
                <div className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-teal-500 bg-white dark:bg-navy-950"
                  />
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-navy-900">
                    <div className="flex items-start gap-4">
                      <div className="hidden rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400 sm:block">
                        <Briefcase className="h-6 w-6" aria-hidden />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                          {job.role}
                        </h3>
                        <p className="mt-0.5 text-sm font-medium text-teal-600 dark:text-teal-400">
                          {job.org}
                          {job.date ? ` · ${job.date}` : ''}
                        </p>
                        <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {job.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal delay={100}>
          <div className="mt-14">
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Certifications
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {certifications.map((cert) => (
                <div
                  key={cert.title}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-navy-900"
                >
                  <div className="rounded-xl bg-teal-50 p-2.5 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                    {cert.date ? (
                      <BadgeCheck className="h-5 w-5" aria-hidden />
                    ) : (
                      <Award className="h-5 w-5" aria-hidden />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {cert.title}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                      {cert.issuer}
                      {cert.date ? ` · ${cert.date}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
