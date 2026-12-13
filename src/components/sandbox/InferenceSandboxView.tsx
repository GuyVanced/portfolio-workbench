import { useCallback, useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { portfolioContent } from '../../data/content';
import type { SandboxControlId } from '../../data/types';
import { useWorkbench } from '../../state/workbenchStore';
import {
  calculateInferenceMetrics,
  REFERENCE_VRAM_GB,
  type SimulatorParams,
} from './simulatorMath';
import { TelemetrySparkline } from './TelemetrySparkline';

function formatControlValue(value: number, unit: string): string {
  return unit.startsWith('-') ? `${value}${unit}` : `${value} ${unit}`;
}

function getInitialParams(): SimulatorParams {
  const map: Record<SandboxControlId, number> = {
    sttChunkMs: 140,
    ragTopK: 6,
    quantBits: 8,
  };
  for (const ctrl of portfolioContent.sandbox.controls) {
    map[ctrl.id] = ctrl.default;
  }
  return map;
}

export function InferenceSandboxView() {
  const { logEvent } = useWorkbench();
  const { title, description, controls } = portfolioContent.sandbox;

  const defaultParams = useMemo(() => getInitialParams(), []);
  const [params, setParams] = useState<SimulatorParams>(defaultParams);

  const metrics = useMemo(() => calculateInferenceMetrics(params), [params]);

  const updateControl = useCallback(
    (id: SandboxControlId, value: number) => {
      setParams((prev) => ({
        ...prev,
        [id]: value,
      }));
    },
    []
  );

  const handleReset = useCallback(() => {
    setParams(defaultParams);
    logEvent(
      'sandbox',
      'RESET',
      `stt=${defaultParams.sttChunkMs}ms, topK=${defaultParams.ragTopK}, quant=${defaultParams.quantBits}-bit`
    );
  }, [defaultParams, logEvent]);

  const sttPct = (params.sttChunkMs / metrics.ttfaMs) * 100;
  const ragPct = (metrics.ragMs / metrics.ttfaMs) * 100;
  const llmPct = (metrics.llmTtftMs / metrics.ttfaMs) * 100;
  const ttsPct = (metrics.ttsFirstChunkMs / metrics.ttfaMs) * 100;

  return (
    <section
      aria-label="GPU Inference Sandbox"
      className="flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface p-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-semibold text-text-primary">
            {title}
          </h1>
          <p className="mt-1 text-sm text-text-secondary max-w-2xl">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-border-strong bg-elevated px-3 py-1.5 text-xs font-medium text-text-primary transition-[transform,color,background-color,border-color] duration-100 ease-out hover:border-signal-primary active:scale-[0.98]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-signal-primary" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Primary telemetry readouts */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border-subtle bg-surface p-4">
          <div className="font-mono text-xs text-text-secondary">
            TTFA (Time-to-First-Audio)
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-semibold text-signal-primary tabular-nums">
            <span>{metrics.ttfaMs}</span>
            <span className="text-xs font-normal text-text-muted">ms</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-text-muted tabular-nums">
            STT + RAG + LLM TTFT + TTS
          </div>
        </div>

        <div className="rounded-lg border border-border-subtle bg-surface p-4">
          <div className="font-mono text-xs text-text-secondary">
            Estimated VRAM
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-semibold text-text-primary tabular-nums">
            <span>{metrics.vramGb}</span>
            <span className="text-xs font-normal text-text-muted">GB</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-text-muted tabular-nums">
            {metrics.vramBudgetPct}% of {REFERENCE_VRAM_GB} GB GPU budget
          </div>
        </div>

        <div className="rounded-lg border border-border-subtle bg-surface p-4">
          <div className="font-mono text-xs text-text-secondary">
            Throughput
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-semibold text-signal-ok tabular-nums">
            <span>{metrics.tokensPerSec}</span>
            <span className="text-xs font-normal text-text-muted">tok/s</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-text-muted tabular-nums">
            Decode rate at {params.quantBits}-bit · top-{params.ragTopK}
          </div>
        </div>
      </div>

      {/* Controls & Latency Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Parameter controls */}
        <div className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-surface p-4 lg:col-span-5">
          <h3 className="text-sm font-medium text-text-primary">
            Pipeline Parameters
          </h3>

          <div className="flex flex-col gap-4">
            {controls.map((ctrl) => {
              const current = params[ctrl.id];
              const canDec = current - ctrl.step >= ctrl.min;
              const canInc = current + ctrl.step <= ctrl.max;

              return (
                <div key={ctrl.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`sandbox-${ctrl.id}`}
                      className="text-xs font-medium text-text-primary"
                    >
                      {ctrl.label}
                    </label>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${ctrl.label}`}
                        disabled={!canDec}
                        onClick={() =>
                          updateControl(
                            ctrl.id,
                            Math.max(ctrl.min, current - ctrl.step)
                          )
                        }
                        className="inline-flex h-6 w-6 items-center justify-center rounded border border-border-subtle bg-elevated text-text-secondary transition-[transform,color,background-color,border-color] duration-100 ease-out hover:border-border-strong hover:text-text-primary disabled:opacity-40 active:scale-[0.98]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>

                      <span className="min-w-[68px] text-center font-mono text-xs font-semibold text-signal-primary tabular-nums">
                        {formatControlValue(current, ctrl.unit)}
                      </span>

                      <button
                        type="button"
                        aria-label={`Increase ${ctrl.label}`}
                        disabled={!canInc}
                        onClick={() =>
                          updateControl(
                            ctrl.id,
                            Math.min(ctrl.max, current + ctrl.step)
                          )
                        }
                        className="inline-flex h-6 w-6 items-center justify-center rounded border border-border-subtle bg-elevated text-text-secondary transition-[transform,color,background-color,border-color] duration-100 ease-out hover:border-border-strong hover:text-text-primary disabled:opacity-40 active:scale-[0.98]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <input
                    id={`sandbox-${ctrl.id}`}
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={current}
                    onChange={(e) =>
                      updateControl(ctrl.id, Number(e.target.value))
                    }
                    className="h-1.5 w-full cursor-pointer accent-signal-primary"
                  />

                  <div className="flex justify-between font-mono text-[11px] text-text-muted tabular-nums">
                    <span>{formatControlValue(ctrl.min, ctrl.unit)}</span>
                    <span>
                      default: {formatControlValue(ctrl.default, ctrl.unit)}
                    </span>
                    <span>{formatControlValue(ctrl.max, ctrl.unit)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Latency breakdown & VRAM budget */}
        <div className="flex flex-col justify-between gap-4 rounded-lg border border-border-subtle bg-surface p-4 lg:col-span-7">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-text-primary">
                TTFA Latency Breakdown
              </h3>
              <span className="font-mono text-xs text-text-secondary tabular-nums">
                {metrics.ttfaMs} ms total
              </span>
            </div>

            {/* Stacked proportional bar */}
            <div
              role="img"
              aria-label={`Latency breakdown: STT VAD ${params.sttChunkMs} ms, RAG ${metrics.ragMs} ms, LLM TTFT ${metrics.llmTtftMs} ms, TTS ${metrics.ttsFirstChunkMs} ms`}
              className="flex h-7 w-full overflow-hidden rounded border border-border-subtle bg-canvas"
            >
              <div
                style={{ width: `${sttPct}%` }}
                className="h-full bg-signal-primary/70"
                title={`STT VAD: ${params.sttChunkMs} ms`}
              />
              <div
                style={{ width: `${ragPct}%` }}
                className="h-full bg-signal-warn/70 border-l border-canvas"
                title={`RAG: ${metrics.ragMs} ms`}
              />
              <div
                style={{ width: `${llmPct}%` }}
                className="h-full bg-signal-ok/70 border-l border-canvas"
                title={`LLM TTFT: ${metrics.llmTtftMs} ms`}
              />
              <div
                style={{ width: `${ttsPct}%` }}
                className="h-full bg-text-secondary/50 border-l border-canvas"
                title={`TTS: ${metrics.ttsFirstChunkMs} ms`}
              />
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono text-xs tabular-nums">
              <div className="rounded border border-border-subtle bg-elevated/60 px-2.5 py-2">
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-sm bg-signal-primary/70"
                  />
                  <span>STT VAD</span>
                </div>
                <div className="mt-1 font-semibold text-text-primary">
                  {params.sttChunkMs} ms
                </div>
              </div>

              <div className="rounded border border-border-subtle bg-elevated/60 px-2.5 py-2">
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-sm bg-signal-warn/70"
                  />
                  <span>RAG</span>
                </div>
                <div className="mt-1 font-semibold text-text-primary">
                  {metrics.ragMs} ms
                </div>
              </div>

              <div className="rounded border border-border-subtle bg-elevated/60 px-2.5 py-2">
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-sm bg-signal-ok/70"
                  />
                  <span>LLM TTFT</span>
                </div>
                <div className="mt-1 font-semibold text-text-primary">
                  {metrics.llmTtftMs} ms
                </div>
              </div>

              <div className="rounded border border-border-subtle bg-elevated/60 px-2.5 py-2">
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-sm bg-text-secondary/50"
                  />
                  <span>TTS</span>
                </div>
                <div className="mt-1 font-semibold text-text-primary">
                  {metrics.ttsFirstChunkMs} ms
                </div>
              </div>
            </div>
          </div>

          {/* VRAM utilization bar */}
          <div className="flex flex-col gap-1.5 border-t border-border-subtle pt-3">
            <div className="flex items-center justify-between font-mono text-xs tabular-nums">
              <span className="text-text-secondary">
                VRAM Envelope ({REFERENCE_VRAM_GB} GB Ref)
              </span>
              <span
                className={
                  metrics.vramBudgetPct > 80
                    ? 'text-signal-warn font-semibold'
                    : 'text-text-primary'
                }
              >
                {metrics.vramGb} / {REFERENCE_VRAM_GB} GB ({metrics.vramBudgetPct}
                %)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded bg-canvas border border-border-subtle">
              <div
                style={{
                  transform: `scaleX(${metrics.vramBudgetPct / 100})`,
                }}
                className={`h-full w-full origin-left transition-transform duration-150 ease-out ${
                  metrics.vramBudgetPct > 80
                    ? 'bg-signal-warn'
                    : 'bg-signal-ok'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rolling Sparkline */}
      <TelemetrySparkline
        ttfaMs={metrics.ttfaMs}
        tokensPerSec={metrics.tokensPerSec}
      />
    </section>
  );
}
