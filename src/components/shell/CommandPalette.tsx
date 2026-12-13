import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Command } from 'cmdk';
import {
  Activity,
  CornerDownLeft,
  FileCode2,
  GitCommitHorizontal,
  GitFork,
  LayoutGrid,
  SlidersHorizontal,
  Terminal,
  X,
  type LucideIcon,
} from 'lucide-react';
import { portfolioContent } from '../../data/content';
import type { WorkbenchView } from '../../data/types';
import { useWorkbench } from '../../state/workbenchStore';
import {
  isCliCommandInput,
  parseAndRunCli,
  type CliExecutionResult,
} from './cliParser';

interface NavCommandItem {
  id: WorkbenchView;
  label: string;
  keywords: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavCommandItem[] = [
  { id: 'overview', label: 'Overview', keywords: 'home summary telemetry', icon: LayoutGrid },
  { id: 'systems', label: 'Systems DAG', keywords: 'architecture dag graph', icon: GitFork },
  { id: 'traces', label: 'Trace Replay', keywords: 'spans latency debug', icon: Activity },
  { id: 'sandbox', label: 'GPU Sandbox', keywords: 'simulator vram quantization', icon: SlidersHorizontal },
  { id: 'log', label: 'Commit Log', keywords: 'experience history career', icon: GitCommitHorizontal },
  { id: 'specs', label: 'Specs & Bio', keywords: 'skills education resume', icon: FileCode2 },
];

export function CommandPalette() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    setView,
    selectSystem,
    toggleHud,
    toggleTheme,
    copyEmail,
    logEvent,
    theme,
  } = useWorkbench();

  const [search, setSearch] = useState('');
  const [cliResult, setCliResult] = useState<CliExecutionResult | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const closePalette = useCallback(() => {
    setSearch('');
    setCliResult(null);
    setCommandPaletteOpen(false);
  }, [setCommandPaletteOpen]);

  useEffect(() => {
    if (commandPaletteOpen && !wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    } else if (!commandPaletteOpen && wasOpenRef.current) {
      setSearch('');
      setCliResult(null);
      const target = previousFocusRef.current;
      previousFocusRef.current = null;
      if (target && target.isConnected) {
        requestAnimationFrame(() => target.focus());
      }
    }
    wasOpenRef.current = commandPaletteOpen;
  }, [commandPaletteOpen]);

  useEffect(() => {
    if (!commandPaletteOpen) return;

    const handleDialogKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || !dialogRef.current.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialogRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleDialogKeyDown, true);
    return () => window.removeEventListener('keydown', handleDialogKeyDown, true);
  }, [commandPaletteOpen]);

  const executeCli = useCallback(
    async (raw: string) => {
      const result = await parseAndRunCli(raw, {
        setView,
        selectSystem,
        toggleHud,
        toggleTheme,
        copyEmail,
        logEvent,
        theme,
      });
      setCliResult(result);
      if (result.closePalette) {
        closePalette();
      }
    },
    [
      setView,
      selectSystem,
      toggleHud,
      toggleTheme,
      copyEmail,
      logEvent,
      theme,
      closePalette,
    ]
  );

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
      return;
    }

    if (e.key === 'Enter' && isCliCommandInput(search)) {
      e.preventDefault();
      e.stopPropagation();
      void executeCli(search);
    }
  };

  if (!commandPaletteOpen) {
    return null;
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Workbench command palette"
      data-testid="command-palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closePalette();
        }
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-canvas/80 px-4 pt-[10vh] sm:pt-[14vh]"
    >
      <Command
        label="Workbench command palette"
        className="w-full max-w-[640px] overflow-hidden rounded-lg border border-border-strong bg-surface"
      >
        <div className="flex items-center gap-2.5 border-b border-border-subtle px-3.5">
          <Terminal
            size={15}
            aria-hidden="true"
            className="shrink-0 text-signal-primary"
          />
          <Command.Input
            value={search}
            onValueChange={(val) => {
              setSearch(val);
              if (cliResult) setCliResult(null);
            }}
            onKeyDown={handleInputKeyDown}
            autoFocus
            placeholder="Type a command (help, open <slug>, trace <slug>) or search..."
            className="h-12 w-full bg-transparent font-mono text-sm text-text-primary placeholder:text-text-muted outline-none focus-visible:ring-1 focus-visible:ring-signal-primary"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close command palette"
            className="inline-flex h-7 items-center gap-1 rounded border border-border-subtle bg-elevated px-2 font-mono text-[11px] text-text-secondary transition-[transform,color,background-color,border-color] duration-100 ease-out hover:border-border-strong hover:text-text-primary active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-signal-primary"
          >
            <X size={12} aria-hidden="true" />
            <span>ESC</span>
          </button>
        </div>

        {cliResult && (
          <div
            role="status"
            className="border-b border-border-subtle bg-elevated px-3.5 py-2.5 font-mono text-xs"
          >
            <div
              className={
                cliResult.ok ? 'text-signal-ok' : 'text-signal-err'
              }
            >
              {cliResult.message}
            </div>
            {cliResult.helpCommands && (
              <ul className="mt-2 space-y-1 border-t border-border-subtle pt-2">
                {cliResult.helpCommands.map((c) => (
                  <li
                    key={c.cmd}
                    className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3"
                  >
                    <span className="shrink-0 text-signal-primary">
                      {c.cmd}
                    </span>
                    <span className="text-text-secondary">
                      {c.description}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <Command.List className="max-h-[360px] overflow-y-auto p-2">
          <Command.Empty className="px-3 py-6 text-center font-mono text-xs text-text-muted">
            No matching items. Type &quot;help&quot; for CLI commands (open &lt;slug&gt;, trace &lt;slug&gt;, sandbox, hud toggle, theme toggle, copy email).
          </Command.Empty>

          <Command.Group
            heading="Navigation"
            className="px-1 py-1 text-[11px] font-mono text-text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Command.Item
                  key={item.id}
                  value={`nav ${item.label} ${item.id} ${item.keywords}`}
                  onSelect={() => {
                    setView(item.id);
                    closePalette();
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-sm text-text-secondary data-[selected=true]:bg-elevated data-[selected=true]:text-text-primary"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      size={14}
                      aria-hidden="true"
                      className="text-signal-primary"
                    />
                    <span className="font-medium">{item.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-text-muted">
                    /{item.id}
                  </span>
                </Command.Item>
              );
            })}
          </Command.Group>

          <Command.Group
            heading="Systems (Open DAG)"
            className="mt-1 px-1 py-1 text-[11px] font-mono text-text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1"
          >
            {portfolioContent.systems.map((sys) => (
              <Command.Item
                key={`open-${sys.slug}`}
                value={`open ${sys.slug} ${sys.code} ${sys.name}`}
                onSelect={() => {
                  selectSystem(sys.slug);
                  setView('systems');
                  closePalette();
                }}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm text-text-secondary data-[selected=true]:bg-elevated data-[selected=true]:text-text-primary"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="shrink-0 rounded border border-border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-signal-primary">
                    {sys.code}
                  </span>
                  <span className="truncate font-medium">{sys.name}</span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-text-muted">
                  open {sys.slug}
                </span>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group
            heading="Traces (Execution Replay)"
            className="mt-1 px-1 py-1 text-[11px] font-mono text-text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1"
          >
            {portfolioContent.systems.map((sys) => (
              <Command.Item
                key={`trace-${sys.slug}`}
                value={`trace ${sys.slug} ${sys.code} ${sys.name}`}
                onSelect={() => {
                  selectSystem(sys.slug);
                  setView('traces');
                  closePalette();
                }}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm text-text-secondary data-[selected=true]:bg-elevated data-[selected=true]:text-text-primary"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Activity
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 text-signal-ok"
                  />
                  <span className="truncate font-medium">
                    {sys.code} · {sys.trace.title}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-text-muted">
                  trace {sys.slug}
                </span>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group
            heading="CLI Commands"
            className="mt-1 px-1 py-1 text-[11px] font-mono text-text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1"
          >
            {portfolioContent.cliCommands.map((cli) => (
              <Command.Item
                key={cli.cmd}
                value={`cli ${cli.cmd} ${cli.description}`}
                onSelect={() => {
                  if (cli.cmd.includes('<slug>')) {
                    setSearch(cli.cmd.replace('<slug>', ''));
                    return;
                  }
                  void executeCli(cli.cmd);
                }}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm text-text-secondary data-[selected=true]:bg-elevated data-[selected=true]:text-text-primary"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="font-mono text-xs text-signal-primary">
                    {cli.cmd}
                  </span>
                  <span className="truncate text-xs text-text-muted">
                    {cli.description}
                  </span>
                </span>
                <CornerDownLeft
                  size={13}
                  aria-hidden="true"
                  className="shrink-0 text-text-muted"
                />
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
