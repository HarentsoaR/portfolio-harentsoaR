'use client';

import Image from 'next/image';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight, FiExternalLink } from 'react-icons/fi';

export interface ProjectCardProps {
  title: string;
  description: string;
  image: string;
  technologies: string[];
  liveUrl?: string;
  gitUrls?: { label: string; url: string }[];
  index?: number;
  total?: number;
}

export function ProjectCard({
  title,
  description,
  image,
  technologies,
  liveUrl,
  gitUrls,
  index = 0,
  total = 9,
}: ProjectCardProps) {
  return (
    <article className="border-animated group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface/80 shadow-card">
      {/* Media */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-surface-2">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(min-width: 1280px) 576px, (min-width: 1024px) 42vw, (min-width: 640px) 60vw, 78vw"
          className="object-cover brightness-100 transition-transform duration-700 ease-cinema group-hover:scale-[1.04] dark:brightness-[0.84]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/10 to-transparent opacity-80 dark:opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-accent-soft/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="absolute left-5 top-5 flex items-center gap-3">
          <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-white/85 backdrop-blur-md">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>

        <div className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/85 opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
          <FiArrowUpRight className="h-4 w-4" />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <h3 className="font-display text-xl font-semibold leading-tight text-ink md:text-2xl">
          {title}
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{description}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {technologies.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-muted transition-colors group-hover:border-accent/30 group-hover:text-ink"
            >
              {tech}
            </span>
          ))}
          {technologies.length > 5 ? (
            <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-accent-soft">
              +{technologies.length - 5}
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
          {liveUrl ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-4 py-2.5 font-display text-xs font-medium text-ink-deep transition-all hover:brightness-110"
            >
              <FiExternalLink className="h-3.5 w-3.5" />
              Live
            </a>
          ) : null}
          {gitUrls?.map((git) => (
            <a
              key={git.label}
              href={git.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink"
            >
              <FaGithub className="h-4 w-4" />
              {git.label}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
