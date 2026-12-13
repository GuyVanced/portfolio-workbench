import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { getSystemBySlug, portfolioContent } from '../../data/content';
import type { SpanStatus, TraceSpan } from '../../data/types';
import { useWorkbench } from '../../state/workbenchStore';

function statusLabel(status: SpanStatus, isFailed: boolean): string {
  if (isFailed) return 'ERR · FAULT INJECTED';
  if (status === 'err') return 'ERR';
  if (status === 'warn') return 'WARN';
  return 'OK';
}

function spanBarTone(status: SpanStatus, isFailed: boolean): string {
  if (isFailed || status === 'err') {
    return 'bg-signal-err/25 border-signal-err text-signal-err';
  }
  if (status === 'warn') {
    return 'bg-signal-warn/25 border-signal-warn text-signal-warn';
  }
  return 'bg-signal-primary/20 border-signal-primary/70 text-text-primary';
}

export function TraceWaterfallView() {
  const { selectedSystemSlug, selectSystem, logEvent } = useWorkbench();
  const system = useMemo(
    () => getSystemBySlug(selectedSystemSlug),
    [selectedSystemSlug]
  );

  const spans = system.trace.spans;
  const totalMs = useMemo(() => {
    const maxEnd = spans.reduce(
      (acc, span) => Math.max(acc, span.startMs + span.durationMs),
      0
    );
    return Math.max(maxEnd, 1);
  }, [spans]);

  const [playheadMs, setPlayheadMs] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [failureInjected, setFailureInjected] = useState<boolean>(false);
  const [selectedSpanId, setSelectedSpanId] = useState<string | null>(
    () => spans[0]?.id ?? null
  );

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  // Reset local trace playback & selection when the active system changes
  useEffect(() => {
    setIsPlaying(false);
    setPlayheadMs(0);
    setFailureInjected(false);
    setSelectedSpanId(system.trace.spans[0]?.id ?? null);
  }, [system]);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const deltaMs = now - lastFrameRef.current;
      lastFrameRef.current = now;

      // Real-time 1x playback scaled comfortably if trace is very short/long
      setPlayheadMs((prev) => {
        const next = prev + deltaMs * 0.5;
        if (next >= totalMs) {
          setIsPlaying(false);
          return totalMs;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
    };
  }, [isPlaying, totalMs]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next && playheadMs >= totalMs) {
        setPlayheadMs(0);
      }
      logEvent(
        'trace',
        next ? 'PLAY' : 'PAUSE',
        `${system.code} @ ${Math.round(playheadMs >= totalMs ? 0 : playheadMs)}ms`
      );
      return next;
    });
  }, [logEvent, playheadMs, system.code, totalMs]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setPlayheadMs(0);
    logEvent('trace', 'RESET', `${system.code} playhead=0ms`);
  }, [logEvent, system.code]);

  const handleToggleFailure = useCallback(() => {
    setFailureInjected((prev) => {
      const next = !prev;
      logEvent(
        'trace',
        next ? 'INJECT_FAULT' : 'CLEAR_FAULT',
        `${system.code}: ${system.trace.failureScenario.label}`
      );
      return next;
    });
  }, [logEvent, system.code, system.trace.failureScenario.label]);

  const selectedSpan: TraceSpan | undefined = useMemo(
    () => spans.find((s) => s.id === selectedSpanId) ?? spans[0],
    [selectedSpanId, spans]
  );

  const playheadPct = Math.min(100, Math.max(0, (playheadMs / totalMs) * 100));

  return (
    <section
      aria-label="Execution Trace Waterfall"
      className="flex flex-col gap-4"
    >
      {/* System selector strip */}
      <div
        role="tablist"
        aria-label="Select system trace"
        className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border-subtle bg-surface p-1.5"
      >
        {portfolioContent.systems.map((sys) => {
          const active = sys.slug === system.slug;
          return (
            <button
              key={sys.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectSystem(sys.slug)}
              className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-signal-primary ${
                active
                  ? 'border-signal-primary bg-elevated text-text-primary'
                  : 'border-transparent bg-transparent text-text-secondary hover:border-border-subtle hover:bg-elevated/60 hover:text-text-primary'
              }`}
            >
              <span className="font-mono text-[11px] text-signal-primary">
                {sys.code}
              </span>
              <span className="truncate max-w-[180px] sm:max-w-none">
                {sys.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Trace header & controls */}
      <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-signal-primary">
                {system.code}
              </span>
              <h2 className="text-base font-semibold text-text-primary">
                {system.trace.title}
              </h2>
            </div>
            <p className="mt-0.5 font-mono text-xs text-text-secondary tabular-nums">
              Total span budget: {totalMs} ms · Playhead:{' '}
              {Math.round(playheadMs)} ms
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-elevated px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-signal-primary active:scale-[0.98]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-signal-primary" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-signal-ok" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-elevated px-2.5 py-1.5 text-xs text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary active:scale-[0.98]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              aria-pressed={failureInjected}
              onClick={handleToggleFailure}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.98] ${
                failureInjected
                  ? 'border-signal-err bg-signal-err/15 text-signal-err'
                  : 'border-border-subtle bg-elevated text-text-secondary hover:border-signal-warn hover:text-text-primary'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>{system.trace.failureScenario.label}</span>
            </button>
          </div>
        </div>

        {/* Timeline scrubber */}
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="flex items-center justify-between font-mono text-[11px] text-text-muted tabular-nums">
            <span>0 ms</span>
            <span>{Math.round(totalMs * 0.25)} ms</span>
            <span>{Math.round(totalMs * 0.5)} ms</span>
            <span>{Math.round(totalMs * 0.75)} ms</span>
            <span>{totalMs} ms</span>
          </div>
          <input
            type="range"
            aria-label="Trace timeline scrubber"
            min={0}
            max={totalMs}
            step={1}
            value={Math.round(playheadMs)}
            onChange={(e) => {
              setIsPlaying(false);
              setPlayheadMs(Number(e.target.value));
            }}
            className="h-1.5 w-full cursor-pointer accent-signal-primary"
          />
        </div>
      </div>

      {/* Waterfall tracks */}
      <div className="rounded-lg border border-border-subtle bg-surface overflow-hidden">
        <div className="grid grid-cols-[1fr_72px] sm:grid-cols-[220px_1fr_76px] border-b border-border-subtle bg-elevated/60 px-3 py-2 font-mono text-[11px] text-text-muted">
          <span>SPAN</span>
          <span className="hidden sm:block">TIMELINE (0–{totalMs} ms)</span>
          <span className="text-right">DUR</span>
        </div>

        <div className="relative divide-y divide-border-subtle">
          {spans.map((span) => {
            const isFailed =
              failureInjected &&
              span.id === system.trace.failureScenario.failedSpanId;
            const isSelected = selectedSpan?.id === span.id;
            const leftPct = (span.startMs / totalMs) * 100;
            const widthPct = Math.max(2, (span.durationMs / totalMs) * 100);
            const activeAtPlayhead =
              playheadMs >= span.startMs &&
              playheadMs <= span.startMs + span.durationMs;

            // Recovery span positioned immediately after the failed span
            const recoveryStartPct = Math.min(
              88,
              ((span.startMs + span.durationMs) / totalMs) * 100
            );
            const recoveryWidthPct = Math.max(10, 100 - recoveryStartPct);

            return (
              <div key={span.id} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => setSelectedSpanId(span.id)}
                  aria-pressed={isSelected}
                  className={`grid w-full grid-cols-1 sm:grid-cols-[220px_1fr_76px] items-center gap-2 px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-signal-primary ${
                    isSelected
                      ? 'bg-elevated'
                      : 'hover:bg-elevated/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 sm:justify-start min-w-0">
                    <span
                      className={`truncate font-mono text-xs ${
                        isFailed
                          ? 'text-signal-err font-semibold'
                          : 'text-text-primary'
                      }`}
                    >
                      {span.name}
                    </span>
                    <span className="sm:hidden font-mono text-xs text-text-secondary tabular-nums">
                      {span.durationMs} ms
                    </span>
                  </div>

                  {/* Proportional timeline bar */}
                  <div className="relative h-6 w-full rounded bg-canvas/80 border border-border-subtle overflow-hidden">
                    <div
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                      className={`absolute top-1 bottom-1 rounded-sm border transition-colors ${spanBarTone(
                        span.status,
                        isFailed
                      )} ${activeAtPlayhead ? 'ring-1 ring-signal-primary' : ''}`}
                    />
                    {/* Vertical playhead */}
                    <div
                      aria-hidden="true"
                      style={{ left: `${playheadPct}%` }}
                      className="pointer-events-none absolute top-0 bottom-0 w-px bg-signal-primary"
                    />
                  </div>

                  <span className="hidden sm:block text-right font-mono text-xs text-text-secondary tabular-nums">
                    {span.durationMs} ms
                  </span>
                </button>

                {/* Injected recovery span when failure injection is active */}
                {isFailed && (
                  <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr_76px] items-center gap-2 border-t border-signal-warn/30 bg-signal-warn/5 px-3 py-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-signal-warn" />
                      <span className="truncate font-mono text-xs text-signal-warn">
                        fallback.recovery
                      </span>
                    </div>

                    <div className="relative flex h-6 w-full items-center rounded border border-signal-warn/40 bg-canvas/80 overflow-hidden">
                      <div
                        style={{
                          left: `${recoveryStartPct}%`,
                          width: `${recoveryWidthPct}%`,
                        }}
                        className="absolute top-1 bottom-1 rounded-sm border border-signal-warn bg-signal-warn/25"
                      />
                      <span className="relative z-10 truncate px-2 font-mono text-[11px] text-signal-warn">
                        {system.trace.failureScenario.recoverySpanLabel}
                      </span>
                    </div>

                    <span className="hidden sm:block text-right font-mono text-[11px] text-signal-warn">
                      RECOVER
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected span inspector strip */}
      {selectedSpan && (
        <div className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-text-primary">
                {selectedSpan.name}
              </span>
              <span
                className={`rounded border px-1.5 py-0.5 font-mono text-[11px] ${
                  failureInjected &&
                  selectedSpan.id === system.trace.failureScenario.failedSpanId
                    ? 'border-signal-err bg-signal-err/15 text-signal-err'
                    : 'border-signal-ok/40 bg-signal-ok/10 text-signal-ok'
                }`}
              >
                {statusLabel(
                  selectedSpan.status,
                  failureInjected &&
                    selectedSpan.id ===
                      system.trace.failureScenario.failedSpanId
                )}
              </span>
            </div>

            <div className="flex items-center gap-4 font-mono text-xs text-text-secondary tabular-nums">
              <span>start: {selectedSpan.startMs} ms</span>
              <span>duration: {selectedSpan.durationMs} ms</span>
              <span>
                end: {selectedSpan.startMs + selectedSpan.durationMs} ms
              </span>
            </div>
          </div>

          <p className="text-sm text-text-secondary">{selectedSpan.detail}</p>

          {failureInjected &&
            selectedSpan.id === system.trace.failureScenario.failedSpanId && (
              <p className="rounded border border-signal-warn/40 bg-signal-warn/10 px-2.5 py-1.5 font-mono text-xs text-signal-warn">
                Recovery path: {system.trace.failureScenario.recoverySpanLabel}
              </p>
            )}
        </div>
      )}
    </section>
  );
}
