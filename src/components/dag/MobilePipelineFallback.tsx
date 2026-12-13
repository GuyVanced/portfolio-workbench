import { ArrowDown } from 'lucide-react';
import type { SystemEntry } from '../../data/types';

interface MobilePipelineFallbackProps {
  system: SystemEntry;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

export function MobilePipelineFallback({
  system,
  selectedNodeId,
  onSelectNode,
}: MobilePipelineFallbackProps) {
  const nodeById = new Map(system.dag.nodes.map((n) => [n.id, n]));

  return (
    <div className="block md:hidden rounded-md border border-border-subtle bg-surface p-3">
      <div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2 font-mono text-xs text-text-secondary">
        <span>
          <span className="text-signal-primary">{system.code}</span> PIPELINE
        </span>
        <span className="tabular-nums text-text-muted">
          {system.dag.nodes.length} stages
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {system.dag.nodes.map((node, index) => {
          const isSelected = selectedNodeId === node.id;
          const incomingEdges = system.dag.edges.filter(
            (e) => e.to === node.id
          );

          return (
            <div key={node.id} className="flex flex-col gap-2">
              {index > 0 && incomingEdges.length > 0 && (
                <div className="flex flex-col items-center gap-1 py-0.5">
                  {incomingEdges.map((edge) => {
                    const source = nodeById.get(edge.from);
                    return (
                      <div
                        key={`${edge.from}-${edge.to}`}
                        className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted"
                      >
                        <ArrowDown
                          className="h-3.5 w-3.5 shrink-0 text-signal-primary"
                          aria-hidden="true"
                        />
                        <span>
                          {source ? `${source.stage}: ` : ''}
                          {edge.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                data-testid={`mobile-dag-node-${node.id}`}
                aria-pressed={isSelected}
                onClick={() => onSelectNode(node.id)}
                className={`flex w-full min-w-0 flex-col gap-1.5 rounded-md border p-3 text-left transition-colors active:scale-[0.98] ${
                  isSelected
                    ? 'border-signal-primary bg-elevated text-text-primary'
                    : 'border-border-subtle bg-canvas text-text-primary hover:border-border-strong'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      isSelected
                        ? 'bg-signal-primary text-canvas font-semibold'
                        : 'bg-elevated text-text-secondary'
                    }`}
                  >
                    {node.stage}
                  </span>
                  <span className="font-mono text-xs text-signal-primary tabular-nums">
                    {node.latencyMs} ms
                  </span>
                </div>
                <div className="text-sm font-medium leading-snug break-words">
                  {node.label}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
