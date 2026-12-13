import {
  Activity,
  FileCode2,
  GitCommitHorizontal,
  GitFork,
  LayoutGrid,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { portfolioContent } from '../../data/content';
import type { WorkbenchView } from '../../data/types';
import { useWorkbench } from '../../state/workbenchStore';

interface NavModuleItem {
  id: WorkbenchView;
  label: string;
  code: string;
  icon: LucideIcon;
}

const NAV_MODULES: NavModuleItem[] = [
  { id: 'overview', label: 'Overview', code: '01', icon: LayoutGrid },
  { id: 'systems', label: 'Systems DAG', code: '02', icon: GitFork },
  { id: 'traces', label: 'Trace Replay', code: '03', icon: Activity },
  { id: 'sandbox', label: 'GPU Sandbox', code: '04', icon: SlidersHorizontal },
  { id: 'log', label: 'Commit Log', code: '05', icon: GitCommitHorizontal },
  { id: 'specs', label: 'Specs & Bio', code: '06', icon: FileCode2 },
];

export function ModuleRail() {
  const { activeView, setView } = useWorkbench();
  const prefersReducedMotion = useReducedMotion();

  return (
    <aside
      aria-label="Workbench modules"
      className="hidden w-[220px] shrink-0 flex-col justify-between border-r border-border-subtle bg-surface md:flex"
    >
      <nav className="flex flex-col gap-1 p-3">
        <div className="mb-1.5 px-2 font-mono text-[11px] text-text-muted">
          modules
        </div>
        {NAV_MODULES.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              data-testid={`nav-${item.id}`}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-signal-primary ${
                isActive
                  ? 'text-text-primary'
                  : 'text-text-secondary hover:bg-elevated/60 hover:text-text-primary'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="workbench-active-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 34 }
                  }
                  className="absolute inset-0 rounded-md border border-border-strong bg-elevated"
                />
              )}
              <span className="relative z-10 flex items-center gap-2.5">
                <Icon
                  size={15}
                  aria-hidden="true"
                  className={
                    isActive ? 'text-signal-primary' : 'text-text-muted'
                  }
                />
                <span className="font-medium">{item.label}</span>
              </span>
              <span className="relative z-10 font-mono text-[11px] tabular-nums text-text-muted">
                {item.code}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-border-subtle px-4 py-3 font-mono text-xs text-text-muted">
        <div className="leading-snug text-text-secondary break-words">
          {portfolioContent.identity.location}
        </div>
        <div className="mt-0.5 tabular-nums">
          schema v{portfolioContent.$schema_version}
        </div>
      </div>
    </aside>
  );
}
