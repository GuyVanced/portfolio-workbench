import { portfolioContent } from '../../data/content';
import type { CliCommand, ThemeMode, WorkbenchView } from '../../data/types';

export interface CliActions {
  setView: (view: WorkbenchView) => void;
  selectSystem: (slug: string) => void;
  toggleHud: () => void;
  toggleTheme: () => void;
  copyEmail: () => Promise<boolean>;
  logEvent: (source: string, action: string, detail: string) => void;
  theme: ThemeMode;
}

export interface CliExecutionResult {
  ok: boolean;
  message: string;
  helpCommands?: CliCommand[];
  closePalette: boolean;
}

function findSystemByQuery(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  return (
    portfolioContent.systems.find(
      (sys) =>
        sys.slug.toLowerCase() === normalized ||
        sys.code.toLowerCase() === normalized
    ) ??
    portfolioContent.systems.find(
      (sys) =>
        sys.slug.toLowerCase().includes(normalized) ||
        sys.name.toLowerCase().includes(normalized)
    ) ??
    null
  );
}

export function isCliCommandInput(raw: string): boolean {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return false;
  return (
    trimmed === 'help' ||
    trimmed === 'sandbox' ||
    trimmed === 'hud toggle' ||
    trimmed === 'theme toggle' ||
    trimmed === 'copy email' ||
    trimmed.startsWith('open ') ||
    trimmed.startsWith('trace ')
  );
}

export async function parseAndRunCli(
  rawInput: string,
  actions: CliActions
): Promise<CliExecutionResult> {
  const trimmed = rawInput.trim();
  const lower = trimmed.toLowerCase();

  if (!trimmed) {
    return {
      ok: false,
      message: 'Empty command. Type "help" for available commands.',
      closePalette: false,
    };
  }

  if (lower === 'help') {
    actions.logEvent('cli', 'HELP', 'Listed available CLI commands');
    return {
      ok: true,
      message: 'Available workbench CLI commands:',
      helpCommands: portfolioContent.cliCommands,
      closePalette: false,
    };
  }

  if (lower === 'sandbox') {
    actions.setView('sandbox');
    actions.logEvent('cli', 'SANDBOX', 'Opened GPU Sandbox');
    return {
      ok: true,
      message: 'Switched to GPU Sandbox.',
      closePalette: true,
    };
  }

  if (lower === 'hud toggle') {
    actions.toggleHud();
    actions.logEvent('cli', 'HUD_TOGGLE', 'Toggled Telemetry HUD');
    return {
      ok: true,
      message: 'Toggled Telemetry HUD.',
      closePalette: true,
    };
  }

  if (lower === 'theme toggle') {
    const nextTheme = actions.theme === 'dark' ? 'light' : 'dark';
    actions.toggleTheme();
    actions.logEvent('cli', 'THEME_TOGGLE', `Switched theme -> ${nextTheme}`);
    return {
      ok: true,
      message: `Switched theme to ${nextTheme}.`,
      closePalette: true,
    };
  }

  if (lower === 'copy email') {
    const copied = await actions.copyEmail();
    actions.logEvent(
      'cli',
      'COPY_EMAIL',
      copied
        ? `Copied ${portfolioContent.identity.email}`
        : 'Clipboard write unavailable'
    );
    return {
      ok: copied,
      message: copied
        ? `Copied ${portfolioContent.identity.email} to clipboard.`
        : `Email: ${portfolioContent.identity.email}`,
      closePalette: false,
    };
  }

  if (lower.startsWith('open')) {
    const arg = trimmed.slice(4).trim();
    if (!arg) {
      const slugs = portfolioContent.systems.map((s) => s.slug).join(', ');
      return {
        ok: false,
        message: `Usage: open <slug>. Available: ${slugs}`,
        closePalette: false,
      };
    }
    const sys = findSystemByQuery(arg);
    if (!sys) {
      const slugs = portfolioContent.systems.map((s) => s.slug).join(', ');
      actions.logEvent('cli', 'OPEN_ERR', `Unknown system "${arg}"`);
      return {
        ok: false,
        message: `System "${arg}" not found. Available: ${slugs}`,
        closePalette: false,
      };
    }
    actions.selectSystem(sys.slug);
    actions.setView('systems');
    actions.logEvent('cli', 'OPEN', `${sys.code} (${sys.slug})`);
    return {
      ok: true,
      message: `Opened ${sys.code} DAG.`,
      closePalette: true,
    };
  }

  if (lower.startsWith('trace')) {
    const arg = trimmed.slice(5).trim();
    if (!arg) {
      const slugs = portfolioContent.systems.map((s) => s.slug).join(', ');
      return {
        ok: false,
        message: `Usage: trace <slug>. Available: ${slugs}`,
        closePalette: false,
      };
    }
    const sys = findSystemByQuery(arg);
    if (!sys) {
      const slugs = portfolioContent.systems.map((s) => s.slug).join(', ');
      actions.logEvent('cli', 'TRACE_ERR', `Unknown system "${arg}"`);
      return {
        ok: false,
        message: `System "${arg}" not found. Available: ${slugs}`,
        closePalette: false,
      };
    }
    actions.selectSystem(sys.slug);
    actions.setView('traces');
    actions.logEvent('cli', 'TRACE', `${sys.code} (${sys.slug})`);
    return {
      ok: true,
      message: `Opened trace replay for ${sys.code}.`,
      closePalette: true,
    };
  }

  actions.logEvent('cli', 'UNKNOWN', trimmed);
  return {
    ok: false,
    message: `Unknown command "${trimmed}". Type "help" for commands.`,
    closePalette: false,
  };
}
