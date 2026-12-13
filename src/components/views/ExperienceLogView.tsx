import { GitCommitHorizontal } from 'lucide-react';
import { portfolioContent } from '../../data/content';

export function ExperienceLogView() {
  const { experience } = portfolioContent;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-subtle pb-4">
        <h1 className="text-xl sm:text-2xl font-semibold text-text-primary">
          Engineering Experience Log
        </h1>
        <span className="font-mono text-xs text-text-muted tabular-nums">
          git log --stat ({experience.length} commits)
        </span>
      </div>

      <div className="border border-border-subtle bg-surface divide-y divide-border-subtle">
        {experience.map((entry) => (
          <article key={entry.commitHash} className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2 py-0.5 border border-border-subtle bg-canvas text-signal-primary">
                  <GitCommitHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{entry.commitHash}</span>
                </span>
                <h2 className="text-base sm:text-lg font-medium text-text-primary">
                  {entry.role}
                </h2>
              </div>

              <span className="font-mono text-xs text-text-secondary tabular-nums">
                {entry.period}
              </span>
            </div>

            <div className="font-mono text-xs sm:text-sm text-text-secondary">
              {entry.org} · {entry.location}
            </div>

            <ul className="space-y-2 border-l border-border-strong pl-4">
              {entry.highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="text-sm text-text-secondary leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
