import { useEffect, useMemo, useState } from 'react';

interface TelemetrySample {
  ttfaMs: number;
  tokensPerSec: number;
}

interface TelemetrySparklineProps {
  ttfaMs: number;
  tokensPerSec: number;
}

const MAX_SAMPLES = 36;
const SVG_WIDTH = 640;
const SVG_HEIGHT = 128;
const PAD_X = 8;
const PAD_Y = 12;

function buildPolylinePoints(
  values: number[],
  minVal: number,
  maxVal: number
): string {
  if (values.length === 0) return '';
  const innerW = SVG_WIDTH - PAD_X * 2;
  const innerH = SVG_HEIGHT - PAD_Y * 2;
  const range = Math.max(maxVal - minVal, 1);

  return values
    .map((val, idx) => {
      const x =
        values.length === 1
          ? PAD_X + innerW
          : PAD_X + (idx / Math.max(values.length - 1, 1)) * innerW;
      const normalized = (val - minVal) / range;
      const y = PAD_Y + innerH - normalized * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function TelemetrySparkline({
  ttfaMs,
  tokensPerSec,
}: TelemetrySparklineProps) {
  const [samples, setSamples] = useState<TelemetrySample[]>(() =>
    Array.from({ length: 12 }, () => ({ ttfaMs, tokensPerSec }))
  );

  useEffect(() => {
    setSamples((prev) => {
      const last = prev[prev.length - 1];
      if (
        last &&
        last.ttfaMs === ttfaMs &&
        last.tokensPerSec === tokensPerSec
      ) {
        return prev;
      }
      const next = [...prev, { ttfaMs, tokensPerSec }];
      return next.length > MAX_SAMPLES
        ? next.slice(next.length - MAX_SAMPLES)
        : next;
    });
  }, [ttfaMs, tokensPerSec]);

  const ttfaStats = useMemo(() => {
    const vals = samples.map((s) => s.ttfaMs);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    return { vals, min, max, current: ttfaMs };
  }, [samples, ttfaMs]);

  const tpsStats = useMemo(() => {
    const vals = samples.map((s) => s.tokensPerSec);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    return { vals, min, max, current: tokensPerSec };
  }, [samples, tokensPerSec]);

  // Pad domain slightly so flat lines sit centered
  const ttfaPoints = useMemo(
    () =>
      buildPolylinePoints(
        ttfaStats.vals,
        Math.min(ttfaStats.min, 250),
        Math.max(ttfaStats.max, ttfaStats.min + 40)
      ),
    [ttfaStats]
  );

  const tpsPoints = useMemo(
    () =>
      buildPolylinePoints(
        tpsStats.vals,
        Math.max(0, Math.min(tpsStats.min, 20)),
        Math.max(tpsStats.max, tpsStats.min + 10)
      ),
    [tpsStats]
  );

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-medium text-text-primary">
            Telemetry Sample History ({samples.length}/{MAX_SAMPLES})
          </h3>
          <p className="text-xs text-text-secondary">
            Rolling deterministic trace of TTFA latency and decode throughput on
            parameter updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs tabular-nums">
          <div className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-signal-primary"
            />
            <span className="text-text-secondary">TTFA</span>
            <span className="text-text-primary">{ttfaStats.current}ms</span>
            <span className="text-text-muted">
              ({ttfaStats.min}–{ttfaStats.max})
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-signal-ok"
            />
            <span className="text-text-secondary">TPS</span>
            <span className="text-text-primary">{tpsStats.current}</span>
            <span className="text-text-muted">
              ({tpsStats.min}–{tpsStats.max})
            </span>
          </div>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded border border-border-subtle bg-canvas/80">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="h-28 w-full block"
          role="img"
          aria-label={`Sparkline showing current TTFA ${ttfaMs} ms and throughput ${tokensPerSec} tokens per second`}
        >
          {/* Horizontal grid hairlines */}
          {[0.25, 0.5, 0.75].map((ratio) => {
            const y = PAD_Y + (SVG_HEIGHT - PAD_Y * 2) * ratio;
            return (
              <line
                key={ratio}
                x1={PAD_X}
                y1={y}
                x2={SVG_WIDTH - PAD_X}
                y2={y}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Throughput polyline */}
          <polyline
            fill="none"
            stroke="var(--signal-ok)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={tpsPoints}
          />

          {/* TTFA polyline */}
          <polyline
            fill="none"
            stroke="var(--signal-primary)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={ttfaPoints}
          />
        </svg>
      </div>
    </div>
  );
}
