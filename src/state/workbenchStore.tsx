import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import {
  DEFAULT_SYSTEM_SLUG,
  getSystemBySlug,
  portfolioContent,
} from '../data/content';
import type {
  ThemeMode,
  WorkbenchEvent,
  WorkbenchView,
} from '../data/types';

const MAX_EVENT_LOG_ENTRIES = 20;

interface WorkbenchState {
  activeView: WorkbenchView;
  selectedSystemSlug: string;
  selectedDagNodeId: string | null;
  theme: ThemeMode;
  hudOpen: boolean;
  wireframeMode: boolean;
  commandPaletteOpen: boolean;
  eventLog: WorkbenchEvent[];
}

type WorkbenchAction =
  | { type: 'SET_VIEW'; view: WorkbenchView }
  | { type: 'SELECT_SYSTEM'; slug: string }
  | { type: 'SELECT_DAG_NODE'; nodeId: string | null }
  | { type: 'SET_THEME'; theme: ThemeMode }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_HUD_OPEN'; open: boolean }
  | { type: 'TOGGLE_HUD' }
  | { type: 'TOGGLE_WIREFRAME' }
  | { type: 'SET_COMMAND_PALETTE_OPEN'; open: boolean }
  | { type: 'TOGGLE_COMMAND_PALETTE' }
  | { type: 'LOG_EVENT'; source: string; action: string; detail: string };

function createTimestamp(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function makeEvent(
  source: string,
  action: string,
  detail: string
): WorkbenchEvent {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: createTimestamp(),
    source,
    action,
    detail,
  };
}

function appendEvent(
  log: WorkbenchEvent[],
  event: WorkbenchEvent
): WorkbenchEvent[] {
  return [event, ...log].slice(0, MAX_EVENT_LOG_ENTRIES);
}

const initialSystem = getSystemBySlug(DEFAULT_SYSTEM_SLUG);

const initialState: WorkbenchState = {
  activeView: 'overview',
  selectedSystemSlug: initialSystem.slug,
  selectedDagNodeId: initialSystem.dag.nodes[0]?.id ?? null,
  theme: 'dark',
  hudOpen: false,
  wireframeMode: false,
  commandPaletteOpen: false,
  eventLog: [
    makeEvent(
      'kernel',
      'BOOT',
      `sys://workbench ready · schema v${portfolioContent.$schema_version}`
    ),
  ],
};

function workbenchReducer(
  state: WorkbenchState,
  action: WorkbenchAction
): WorkbenchState {
  switch (action.type) {
    case 'SET_VIEW': {
      if (state.activeView === action.view) return state;
      return {
        ...state,
        activeView: action.view,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('router', 'VIEW', `Switched module -> ${action.view}`)
        ),
      };
    }
    case 'SELECT_SYSTEM': {
      const sys = getSystemBySlug(action.slug);
      const firstNodeId = sys.dag.nodes[0]?.id ?? null;
      return {
        ...state,
        selectedSystemSlug: sys.slug,
        selectedDagNodeId: firstNodeId,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('dag', 'SELECT_SYS', `${sys.code} (${sys.slug})`)
        ),
      };
    }
    case 'SELECT_DAG_NODE': {
      return {
        ...state,
        selectedDagNodeId: action.nodeId,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('dag', 'INSPECT_NODE', action.nodeId ?? 'none')
        ),
      };
    }
    case 'SET_THEME': {
      return {
        ...state,
        theme: action.theme,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('theme', 'SET', `theme=${action.theme}`)
        ),
      };
    }
    case 'TOGGLE_THEME': {
      const nextTheme: ThemeMode = state.theme === 'dark' ? 'light' : 'dark';
      return {
        ...state,
        theme: nextTheme,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('theme', 'TOGGLE', `theme=${nextTheme}`)
        ),
      };
    }
    case 'SET_HUD_OPEN': {
      return {
        ...state,
        hudOpen: action.open,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('hud', action.open ? 'OPEN' : 'CLOSE', 'Telemetry HUD')
        ),
      };
    }
    case 'TOGGLE_HUD': {
      const nextHud = !state.hudOpen;
      return {
        ...state,
        hudOpen: nextHud,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('hud', nextHud ? 'OPEN' : 'CLOSE', 'Telemetry HUD')
        ),
      };
    }
    case 'TOGGLE_WIREFRAME': {
      const nextWireframe = !state.wireframeMode;
      return {
        ...state,
        wireframeMode: nextWireframe,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('hud', 'WIREFRAME', `wireframe=${String(nextWireframe)}`)
        ),
      };
    }
    case 'SET_COMMAND_PALETTE_OPEN': {
      if (state.commandPaletteOpen === action.open) return state;
      return {
        ...state,
        commandPaletteOpen: action.open,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('cmdk', action.open ? 'OPEN' : 'CLOSE', 'Command Palette')
        ),
      };
    }
    case 'TOGGLE_COMMAND_PALETTE': {
      const nextOpen = !state.commandPaletteOpen;
      return {
        ...state,
        commandPaletteOpen: nextOpen,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent('cmdk', nextOpen ? 'OPEN' : 'CLOSE', 'Command Palette')
        ),
      };
    }
    case 'LOG_EVENT': {
      return {
        ...state,
        eventLog: appendEvent(
          state.eventLog,
          makeEvent(action.source, action.action, action.detail)
        ),
      };
    }
  }
}

interface WorkbenchContextValue extends WorkbenchState {
  setView: (view: WorkbenchView) => void;
  selectSystem: (slug: string) => void;
  selectDagNode: (nodeId: string | null) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setHudOpen: (open: boolean) => void;
  toggleHud: () => void;
  toggleWireframe: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  logEvent: (source: string, action: string, detail: string) => void;
  copyEmail: () => Promise<boolean>;
}

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function WorkbenchProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(workbenchReducer, initialState);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.dataset.wireframe = String(state.wireframeMode);
  }, [state.wireframeMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
        return;
      }

      if (e.key === 'Escape' && state.commandPaletteOpen) {
        e.preventDefault();
        dispatch({ type: 'SET_COMMAND_PALETTE_OPEN', open: false });
        return;
      }

      if (
        e.shiftKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'd' &&
        !isEditableTarget(e.target)
      ) {
        e.preventDefault();
        dispatch({ type: 'TOGGLE_HUD' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.commandPaletteOpen]);

  const setView = useCallback(
    (view: WorkbenchView) => dispatch({ type: 'SET_VIEW', view }),
    []
  );
  const selectSystem = useCallback(
    (slug: string) => dispatch({ type: 'SELECT_SYSTEM', slug }),
    []
  );
  const selectDagNode = useCallback(
    (nodeId: string | null) => dispatch({ type: 'SELECT_DAG_NODE', nodeId }),
    []
  );
  const setTheme = useCallback(
    (theme: ThemeMode) => dispatch({ type: 'SET_THEME', theme }),
    []
  );
  const toggleTheme = useCallback(() => dispatch({ type: 'TOGGLE_THEME' }), []);
  const setHudOpen = useCallback(
    (open: boolean) => dispatch({ type: 'SET_HUD_OPEN', open }),
    []
  );
  const toggleHud = useCallback(() => dispatch({ type: 'TOGGLE_HUD' }), []);
  const toggleWireframe = useCallback(
    () => dispatch({ type: 'TOGGLE_WIREFRAME' }),
    []
  );
  const setCommandPaletteOpen = useCallback(
    (open: boolean) => dispatch({ type: 'SET_COMMAND_PALETTE_OPEN', open }),
    []
  );
  const toggleCommandPalette = useCallback(
    () => dispatch({ type: 'TOGGLE_COMMAND_PALETTE' }),
    []
  );
  const logEvent = useCallback(
    (source: string, action: string, detail: string) =>
      dispatch({ type: 'LOG_EVENT', source, action, detail }),
    []
  );

  const copyEmail = useCallback(async (): Promise<boolean> => {
    const email = portfolioContent.identity.email;
    let copied = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    dispatch({
      type: 'LOG_EVENT',
      source: 'clipboard',
      action: copied ? 'COPY_EMAIL' : 'COPY_EMAIL_FAIL',
      detail: email,
    });
    return copied;
  }, []);

  const value = useMemo<WorkbenchContextValue>(
    () => ({
      ...state,
      setView,
      selectSystem,
      selectDagNode,
      setTheme,
      toggleTheme,
      setHudOpen,
      toggleHud,
      toggleWireframe,
      setCommandPaletteOpen,
      toggleCommandPalette,
      logEvent,
      copyEmail,
    }),
    [
      state,
      setView,
      selectSystem,
      selectDagNode,
      setTheme,
      toggleTheme,
      setHudOpen,
      toggleHud,
      toggleWireframe,
      setCommandPaletteOpen,
      toggleCommandPalette,
      logEvent,
      copyEmail,
    ]
  );

  return (
    <WorkbenchContext.Provider value={value}>
      {children}
    </WorkbenchContext.Provider>
  );
}

export function useWorkbench(): WorkbenchContextValue {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) {
    throw new Error('useWorkbench must be used inside WorkbenchProvider');
  }
  return ctx;
}
