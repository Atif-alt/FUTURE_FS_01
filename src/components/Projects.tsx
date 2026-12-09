import { ExternalLink, Folder, Github } from 'lucide-react';
import { projects } from '@/data/portfolio';
import { Reveal, SectionHeading } from '@/components/Shared';

export default function Projects() {
  return (
    <section id="projects" className="py-24 sm:py-32">
      <div className="section-container">
        <Reveal>
          <SectionHeading eyebrow="04. Projects" title="Things I've Built" />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <Reveal key={project.title} delay={(i % 3) * 80} className="h-full">
              <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-navy-900">
                <div className="flex items-center justify-between">
                  <Folder
                    className="h-9 w-9 text-teal-600 dark:text-teal-400"
                    aria-hidden
                  />
                  <div className="flex items-center gap-1">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} live demo`}
                        className="rounded-md p-2 text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
                      >
                        <ExternalLink className="h-5 w-5" aria-hidden />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} source code on GitHub`}
                        className="rounded-md p-2 text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
                      >
                        <Github className="h-5 w-5" aria-hidden />
                      </a>
                    )}
                  </div>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 transition-colors group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-400">
                  {project.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {project.description}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <li
                      key={t}
                      className="font-mono text-xs text-teal-700 dark:text-teal-400"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
