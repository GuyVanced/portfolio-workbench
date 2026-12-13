import { Activity, Command, Moon, Sun } from 'lucide-react';
import { portfolioContent } from '../../data/content';
import type { WorkbenchView } from '../../data/types';
import { useWorkbench } from '../../state/workbenchStore';

const VIEW_BREADCRUMB: Record<WorkbenchView, string> = {
  overview: 'overview',
  systems: 'systems-dag',
  traces: 'trace-replay',
  sandbox: 'gpu-sandbox',
  log: 'commit-log',
  specs: 'specs-bio',
};

export function TopTelemetryBar() {
  const {
    activeView,
    theme,
    hudOpen,
    toggleTheme,
    toggleHud,
    toggleCommandPalette,
  } = useWorkbench();

  return (
    <header className="sticky top-0 z-30 flex h-12 w-full shrink-0 items-center justify-between gap-2 border-b border-border-subtle bg-surface px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <span className="shrink-0 rounded border border-border-subtle bg-elevated px-2 py-0.5 font-mono text-xs font-medium text-signal-primary">
          sys://workbench
        </span>
        <span
          aria-hidden="true"
          className="hidden font-mono text-xs text-text-muted sm:inline"
        >
          /
        </span>
        <span className="hidden truncate font-mono text-xs text-text-secondary sm:inline">
          {VIEW_BREADCRUMB[activeView]}
        </span>
        <span
          aria-hidden="true"
          className="hidden font-mono text-xs text-text-muted md:inline"
        >
          ·
        </span>
        <span className="hidden truncate font-mono text-xs text-text-muted md:inline">
          {portfolioContent.identity.handle}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div
          className="hidden items-center gap-1.5 rounded border border-border-subtle bg-elevated px-2 py-1 lg:flex"
          title={portfolioContent.identity.status}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-signal-ok"
          />
          <span className="font-mono text-[11px] text-text-secondary">
            {portfolioContent.identity.status}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleCommandPalette}
          aria-label="Open command palette"
          data-testid="cmdk-trigger"
          className="inline-flex h-7 items-center gap-1.5 rounded border border-border-subtle bg-elevated px-2 font-mono text-xs text-text-secondary transition-[transform,color,background-color,border-color] duration-100 ease-out hover:border-border-strong hover:text-text-primary active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-signal-primary"
        >
          <Command size={12} aria-hidden="true" />
          <span>K</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          title={
            theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          data-testid="theme-toggle"
          className="inline-flex h-7 w-7 items-center justify-center rounded border border-border-subtle bg-elevated text-text-secondary transition-[transform,color,background-color,border-color] duration-100 ease-out hover:border-border-strong hover:text-text-primary active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-signal-primary"
        >
          {theme === 'dark' ? (
            <Sun size={14} aria-hidden="true" />
          ) : (
            <Moon size={14} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleHud}
          aria-pressed={hudOpen}
          aria-label="Toggle telemetry HUD"
          data-testid="hud-toggle"
          className={`inline-flex h-7 items-center gap-1.5 rounded border px-2 font-mono text-xs transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-signal-primary ${
            hudOpen
              ? 'border-signal-primary bg-elevated text-signal-primary'
              : 'border-border-subtle bg-elevated text-text-secondary hover:border-border-strong hover:text-text-primary'
          }`}
        >
          <Activity size={13} aria-hidden="true" />
          <span>HUD</span>
        </button>
      </div>
    </header>
  );
}
