import { useRef, type KeyboardEvent } from 'react';
import type { SystemEntry } from '../../data/types';

interface SystemSelectorBarProps {
  systems: SystemEntry[];
  activeSlug: string;
  onSelect: (slug: string) => void;
}

function getStatusDotClass(status: string): string {
  if (status === 'PRODUCTION' || status === 'LIVE') {
    return 'bg-signal-ok';
  }
  if (status === 'CAPSTONE') {
    return 'bg-signal-primary';
  }
  return 'bg-text-muted';
}

export function SystemSelectorBar({
  systems,
  activeSlug,
  onSelect,
}: SystemSelectorBarProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let targetIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      targetIdx = (idx + 1) % systems.length;
    } else if (e.key === 'ArrowLeft') {
      targetIdx = (idx - 1 + systems.length) % systems.length;
    } else if (e.key === 'Home') {
      targetIdx = 0;
    } else if (e.key === 'End') {
      targetIdx = systems.length - 1;
    }

    if (targetIdx !== null) {
      e.preventDefault();
      const targetSys = systems[targetIdx];
      if (targetSys) {
        onSelect(targetSys.slug);
        tabRefs.current[targetIdx]?.focus();
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label="System architecture selector"
      className="flex flex-wrap gap-2"
    >
      {systems.map((sys, idx) => {
        const isActive = sys.slug === activeSlug;
        return (
          <button
            key={sys.slug}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            id={`system-tab-${sys.slug}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls="dag-tabpanel"
            tabIndex={isActive ? 0 : -1}
            data-testid={`system-tab-${sys.slug}`}
            onClick={() => onSelect(sys.slug)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`group flex items-center gap-2 rounded-md border px-3 py-2 text-left transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] ${
              isActive
                ? 'border-signal-primary bg-elevated text-text-primary'
                : 'border-border-subtle bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary'
            }`}
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${getStatusDotClass(
                sys.status
              )}`}
              aria-hidden="true"
            />
            <span className="shrink-0 whitespace-nowrap font-mono text-xs text-signal-primary">
              {sys.code}
            </span>
            <span className="text-xs font-medium">{sys.name}</span>
            <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-text-muted tabular-nums">
              {sys.year}
            </span>
          </button>
        );
      })}
    </div>
  );
}
