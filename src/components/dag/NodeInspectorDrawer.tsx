import { Activity, ExternalLink, ShieldCheck } from 'lucide-react';
import type { DagNode, SystemEntry } from '../../data/types';

interface NodeInspectorDrawerProps {
  system: SystemEntry;
  node: DagNode;
  onReplayTrace: () => void;
}

export function NodeInspectorDrawer({
  system,
  node,
  onReplayTrace,
}: NodeInspectorDrawerProps) {
  const hasRepo = Boolean(system.repoUrl);
  const hasLive = Boolean(system.liveUrl);

  return (
    <aside
      aria-label="Node and system inspector"
      className="flex min-w-0 flex-col gap-5 rounded-md border border-border-subtle bg-surface p-4 md:p-5"
    >
      {/* Selected Node Header */}
      <div className="flex flex-col gap-2 border-b border-border-subtle pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-signal-primary px-2 py-0.5 font-mono text-xs font-semibold text-canvas">
              {node.stage}
            </span>
            <span className="font-mono text-xs text-text-muted">
              node://{node.id}
            </span>
          </div>
          <span className="font-mono text-xs font-medium text-signal-primary tabular-nums">
            {node.latencyMs} ms
          </span>
        </div>

        <h2 className="text-base font-semibold tracking-tight text-text-primary">
          {node.label}
        </h2>
        <p className="text-sm leading-relaxed text-text-secondary">
          {node.summary}
        </p>
      </div>

      {/* Architectural Invariant */}
      <div className="flex items-start gap-2.5 rounded border border-border-subtle bg-elevated px-3 py-2.5">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-signal-ok"
          aria-hidden="true"
        />
        <div className="min-w-0 text-xs leading-relaxed text-text-primary">
          <span className="font-mono text-signal-ok">INVARIANT: </span>
          <span>{node.invariant}</span>
        </div>
      </div>

      {/* Code Snippet */}
      <div className="min-w-0">
        <div className="mb-1.5 font-mono text-xs text-text-muted">
          implementation_excerpt
        </div>
        <pre className="max-w-full overflow-x-auto rounded border border-border-subtle bg-canvas p-3 font-mono text-xs leading-relaxed text-text-primary">
          <code>{node.codeSnippet}</code>
        </pre>
      </div>

      {/* System Context: Problem & Solution */}
      <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
        <div>
          <h3 className="mb-1 font-mono text-xs font-medium text-text-muted">
            Problem
          </h3>
          <p className="text-xs leading-relaxed text-text-secondary">
            {system.problem}
          </p>
        </div>
        <div>
          <h3 className="mb-1 font-mono text-xs font-medium text-text-muted">
            Solution
          </h3>
          <p className="text-xs leading-relaxed text-text-secondary">
            {system.solution}
          </p>
        </div>
      </div>

      {/* Benchmarks Table */}
      <div className="min-w-0 border-t border-border-subtle pt-4">
        <h3 className="mb-2 font-mono text-xs font-medium text-text-muted">
          Benchmarks
        </h3>
        <div className="overflow-x-auto rounded border border-border-subtle">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border-subtle bg-elevated font-mono text-[11px] text-text-muted">
                <th className="px-2.5 py-2 font-medium">Metric</th>
                <th className="px-2.5 py-2 font-medium">Measured</th>
                <th className="px-2.5 py-2 font-medium">Baseline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {system.benchmarks.map((row) => (
                <tr key={row.metric} className="bg-canvas">
                  <td className="px-2.5 py-2 text-text-secondary">
                    {row.metric}
                  </td>
                  <td className="px-2.5 py-2 font-mono font-medium text-signal-primary tabular-nums">
                    {row.value}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-text-muted tabular-nums">
                    {row.baseline}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stack Tags */}
      <div className="border-t border-border-subtle pt-4">
        <h3 className="mb-2 font-mono text-xs font-medium text-text-muted">
          Stack
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {system.stack.map((tech) => (
            <span
              key={tech}
              className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-[11px] text-text-secondary"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Actions & External Links */}
      <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
        <button
          type="button"
          onClick={onReplayTrace}
          className="inline-flex items-center gap-2 rounded-md bg-signal-primary px-3.5 py-2 font-mono text-xs font-semibold text-canvas transition-[transform,opacity] duration-100 ease-out hover:opacity-90 active:scale-[0.98]"
        >
          <Activity className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Replay Execution Trace</span>
        </button>

        {hasRepo && (
          <a
            href={system.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-elevated px-3 py-2 font-mono text-xs text-text-primary transition-[transform,color,background-color,border-color] duration-100 ease-out hover:border-signal-primary active:scale-[0.98]"
          >
            <span>Source</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}

        {hasLive && (
          <a
            href={system.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-elevated px-3 py-2 font-mono text-xs text-text-primary transition-[transform,color,background-color,border-color] duration-100 ease-out hover:border-signal-primary active:scale-[0.98]"
          >
            <span>Live Demo</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </aside>
  );
}
