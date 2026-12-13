import { useEffect, useState } from 'react';
import { Activity, Grid, X } from 'lucide-react';
import { useWorkbench } from '../../state/workbenchStore';

export function TelemetryHud() {
  const {
    hudOpen,
    setHudOpen,
    wireframeMode,
    toggleWireframe,
    activeView,
    selectedSystemSlug,
    eventLog,
  } = useWorkbench();

  const [fps, setFps] = useState<number>(60);
  const [domCount, setDomCount] = useState<number>(0);
  const [viewport, setViewport] = useState<string>(() =>
    typeof window !== 'undefined'
      ? `${window.innerWidth}x${window.innerHeight}`
      : '0x0'
  );

  useEffect(() => {
    if (!hudOpen) return;

    let frameCount = 0;
    let lastSampleTime = performance.now();
    let rafId = 0;

    const updateDomAndFps = (now: number) => {
      frameCount += 1;
      const elapsed = now - lastSampleTime;

      if (elapsed >= 400) {
        const measuredFps = Math.round((frameCount * 1000) / elapsed);
        setFps(measuredFps);
        setDomCount(document.getElementsByTagName('*').length);
        frameCount = 0;
        lastSampleTime = now;
      }

      rafId = window.requestAnimationFrame(updateDomAndFps);
    };

    setDomCount(document.getElementsByTagName('*').length);
    rafId = window.requestAnimationFrame(updateDomAndFps);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [hudOpen, activeView, selectedSystemSlug]);

  useEffect(() => {
    if (!hudOpen) return;

    const handleResize = () => {
      setViewport(`${window.innerWidth}x${window.innerHeight}`);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [hudOpen]);

  if (!hudOpen) return null;

  return (
    <aside
      data-testid="telemetry-hud"
      aria-label="Workbench Telemetry HUD"
      className="fixed right-3 bottom-[72px] left-3 sm:left-auto sm:w-[390px] md:bottom-3 z-50 bg-surface border border-border-strong text-text-primary"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border-subtle bg-elevated">
        <div className="flex items-center gap-2 min-w-0">
          <Activity className="w-3.5 h-3.5 text-signal-primary shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs font-medium tracking-tight text-text-primary truncate">
            TELEMETRY_HUD
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleWireframe}
            aria-pressed={wireframeMode}
            className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-mono border transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] cursor-pointer ${
              wireframeMode
                ? 'border-signal-primary text-signal-primary bg-canvas'
                : 'border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-strong bg-surface'
            }`}
          >
            <Grid className="w-3 h-3" aria-hidden="true" />
            <span>WIREFRAME {wireframeMode ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setHudOpen(false)}
            aria-label="Close Telemetry HUD"
            className="inline-flex items-center justify-center w-6 h-6 border border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-strong bg-surface transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 border-b border-border-subtle divide-x divide-y divide-border-subtle font-mono text-xs">
        <div className="px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-text-muted text-[11px]">FPS</span>
          <span className="tabular-nums text-signal-ok font-medium">{fps}</span>
        </div>
        <div className="px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-text-muted text-[11px]">DOM</span>
          <span className="tabular-nums text-text-primary font-medium">{domCount}</span>
        </div>
        <div className="px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-text-muted text-[11px]">VIEWPORT</span>
          <span className="tabular-nums text-text-primary">{viewport}</span>
        </div>
        <div className="px-3 py-2 flex items-center justify-between gap-2 min-w-0">
          <span className="text-text-muted text-[11px] shrink-0">ROUTE</span>
          <span className="tabular-nums text-signal-primary truncate">
            {activeView} / {selectedSystemSlug}
          </span>
        </div>
      </div>

      <div className="px-3 py-2">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-[11px] text-text-muted">
            EVENT_BUS ({eventLog.length}/20)
          </span>
        </div>
        <div className="max-h-44 overflow-y-auto border border-border-subtle bg-canvas divide-y divide-border-subtle">
          {eventLog.map((evt) => (
            <div
              key={evt.id}
              className="px-2 py-1 font-mono text-[11px] tabular-nums flex items-baseline gap-2 leading-snug"
            >
              <span className="text-text-muted shrink-0">{evt.timestamp}</span>
              <span className="text-signal-primary shrink-0">{evt.source}</span>
              <span className="text-text-secondary shrink-0">{evt.action}</span>
              <span className="text-text-primary truncate">{evt.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
