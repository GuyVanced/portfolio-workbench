import { useMemo } from 'react';
import { ArrowDown } from 'lucide-react';
import type { DagEdge, DagNode, SystemEntry } from '../../data/types';

interface MobilePipelineFallbackProps {
  system: SystemEntry;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

function getTopologicalNodes(nodes: DagNode[], edges: DagEdge[]): DagNode[] {
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const n of nodes) {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
  }

  for (const e of edges) {
    if (!nodeById.has(e.from) || !nodeById.has(e.to)) continue;
    adj.get(e.from)?.push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const n of nodes) {
    if ((inDegree.get(n.id) ?? 0) === 0) queue.push(n.id);
  }

  const ordered: DagNode[] = [];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const id = queue.shift();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const node = nodeById.get(id);
    if (node) ordered.push(node);
    for (const next of adj.get(id) ?? []) {
      const deg = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, deg);
      if (deg === 0) queue.push(next);
    }
  }

  for (const n of nodes) {
    if (!seen.has(n.id)) ordered.push(n);
  }

  return ordered;
}

export function MobilePipelineFallback({
  system,
  selectedNodeId,
  onSelectNode,
}: MobilePipelineFallbackProps) {
  const nodeById = useMemo(
    () => new Map(system.dag.nodes.map((n) => [n.id, n])),
    [system.dag.nodes]
  );

  const orderedNodes = useMemo(
    () => getTopologicalNodes(system.dag.nodes, system.dag.edges),
    [system.dag.nodes, system.dag.edges]
  );

  return (
    <div className="block md:hidden rounded-md border border-border-subtle bg-surface p-3">
      <div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2 font-mono text-xs text-text-secondary">
        <span>
          <span className="text-signal-primary">{system.code}</span> PIPELINE
        </span>
        <span className="tabular-nums text-text-muted">
          {orderedNodes.length} stages
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {orderedNodes.map((node, index) => {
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
                className={`flex w-full min-w-0 flex-col gap-1.5 rounded-md border p-3 text-left transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] ${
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
