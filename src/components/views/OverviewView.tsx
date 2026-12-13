import { ArrowUpRight, Cpu, GitBranch, Terminal, Activity } from 'lucide-react';
import { portfolioContent } from '../../data/content';
import { useWorkbench } from '../../state/workbenchStore';

export function OverviewView() {
  const { setView, selectSystem, setCommandPaletteOpen } = useWorkbench();
  const { identity, telemetry, systems } = portfolioContent;

  return (
    <div className="space-y-8">
      {/* Identity & Operate Block */}
      <section className="border border-border-subtle bg-surface p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text-primary">
                {identity.name}
              </h1>
              <span className="font-mono text-sm text-signal-primary">
                @{identity.handle}
              </span>
            </div>
            <p className="font-mono text-xs sm:text-sm text-text-secondary">
              {identity.role} · {identity.location}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-2.5 py-1 border border-border-subtle bg-canvas font-mono text-xs text-text-primary">
            <span
              className="w-2 h-2 rounded-full bg-signal-ok shrink-0"
              aria-hidden="true"
            />
            <span>{identity.status}</span>
          </div>
        </div>

        <div className="space-y-3 max-w-3xl">
          <p className="text-lg sm:text-xl font-medium text-text-primary leading-snug">
            {identity.headline}
          </p>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            {identity.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setView('systems')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-mono font-medium bg-signal-primary text-canvas hover:opacity-90 transition-[transform,opacity] duration-100 ease-out active:scale-[0.98] cursor-pointer"
          >
            <GitBranch className="w-4 h-4" aria-hidden="true" />
            <span>Inspect Systems DAG</span>
          </button>

          <button
            type="button"
            onClick={() => setView('traces')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-mono border border-border-strong bg-elevated text-text-primary hover:border-signal-primary transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] cursor-pointer"
          >
            <Activity className="w-4 h-4 text-signal-primary" aria-hidden="true" />
            <span>Replay Traces</span>
          </button>

          <button
            type="button"
            onClick={() => setView('sandbox')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-mono border border-border-subtle bg-canvas text-text-primary hover:border-border-strong transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] cursor-pointer"
          >
            <Cpu className="w-4 h-4 text-text-secondary" aria-hidden="true" />
            <span>GPU Sandbox</span>
          </button>

          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-mono border border-border-subtle bg-canvas text-text-secondary hover:text-text-primary hover:border-border-strong transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] cursor-pointer"
          >
            <Terminal className="w-4 h-4" aria-hidden="true" />
            <span>Open CLI (⌘K)</span>
          </button>
        </div>
      </section>

      {/* 4-Column Hairline Telemetry Strip */}
      <section aria-label="Key Engineering Telemetry">
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-border-subtle bg-surface divide-x divide-y lg:divide-y-0 divide-border-subtle">
          {telemetry.metrics.map((metric) => (
            <div key={metric.id} className="p-4 sm:p-5 space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-2xl sm:text-3xl font-semibold text-text-primary tabular-nums">
                  {metric.value}
                </span>
                <span className="font-mono text-xs text-signal-primary tabular-nums">
                  {metric.unit}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-text-secondary">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Operable Systems Matrix */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-text-primary">
            Operable Systems Matrix
          </h2>
          <span className="font-mono text-xs text-text-muted tabular-nums">
            {systems.length} registered architectures
          </span>
        </div>

        <div className="border border-border-subtle bg-surface divide-y divide-border-subtle">
          {systems.map((sys) => {
            const statusColor =
              sys.status === 'PRODUCTION'
                ? 'text-signal-ok border-border-strong'
                : sys.status === 'LIVE'
                  ? 'text-signal-primary border-border-strong'
                  : 'text-text-secondary border-border-subtle';

            return (
              <div
                key={sys.slug}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-elevated/40 transition-colors"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-medium text-signal-primary tabular-nums">
                      {sys.code}
                    </span>
                    <h3 className="text-base font-medium text-text-primary">
                      {sys.name}
                    </h3>
                    <span
                      className={`font-mono text-[11px] px-1.5 py-0.5 border ${statusColor}`}
                    >
                      {sys.status}
                    </span>
                    <span className="font-mono text-xs text-text-muted tabular-nums">
                      {sys.year}
                    </span>
                  </div>

                  <p className="text-sm text-text-secondary leading-relaxed">
                    {sys.tagline}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {sys.stack.slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[11px] px-2 py-0.5 border border-border-subtle bg-canvas text-text-secondary"
                      >
                        {tech}
                      </span>
                    ))}
                    {sys.stack.length > 6 && (
                      <span className="font-mono text-[11px] px-2 py-0.5 text-text-muted tabular-nums">
                        +{sys.stack.length - 6}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      selectSystem(sys.slug);
                      setView('systems');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs border border-border-strong bg-elevated text-text-primary hover:border-signal-primary transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] cursor-pointer"
                  >
                    <span>Open DAG</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-signal-primary" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      selectSystem(sys.slug);
                      setView('traces');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs border border-border-subtle bg-canvas text-text-secondary hover:text-text-primary hover:border-border-strong transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] cursor-pointer"
                  >
                    <span>Trace</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Primary Stack Strip */}
      <section className="border border-border-subtle bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="font-mono text-xs text-text-muted shrink-0">
          Primary Stack
        </span>
        <div className="flex flex-wrap gap-2">
          {telemetry.primaryStack.map((item) => (
            <span
              key={item}
              className="font-mono text-xs px-2.5 py-1 border border-border-subtle bg-canvas text-text-primary"
            >
              {item}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
