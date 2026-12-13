import {
  Activity,
  FileCode2,
  GitCommitHorizontal,
  GitFork,
  LayoutGrid,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import type { WorkbenchView } from '../../data/types';
import { useWorkbench } from '../../state/workbenchStore';

interface MobileNavItem {
  id: WorkbenchView;
  label: string;
  icon: LucideIcon;
}

const MOBILE_NAV_ITEMS: MobileNavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'systems', label: 'Systems', icon: GitFork },
  { id: 'traces', label: 'Traces', icon: Activity },
  { id: 'sandbox', label: 'Sandbox', icon: SlidersHorizontal },
  { id: 'log', label: 'Log', icon: GitCommitHorizontal },
  { id: 'specs', label: 'Specs', icon: FileCode2 },
];

export function MobileDock() {
  const { activeView, setView } = useWorkbench();

  return (
    <nav
      aria-label="Mobile workbench navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex h-[60px] border-t border-border-subtle bg-surface md:hidden"
    >
      {MOBILE_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setView(item.id)}
            data-testid={`mobile-nav-${item.id}`}
            aria-current={isActive ? 'page' : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-signal-primary ${
              isActive
                ? 'text-signal-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Icon size={16} aria-hidden="true" />
            <span className="max-w-full truncate text-[10px] font-medium leading-none">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
