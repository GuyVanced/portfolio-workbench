import { useMemo, useRef, type KeyboardEvent } from 'react';
import type { DagEdge, DagNode, SystemEntry } from '../../data/types';

interface ArchitectureDagCanvasProps {
  system: SystemEntry;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

interface PositionedNode {
  node: DagNode;
  col: number;
  row: number;
  x: number;
  y: number;
}

interface ComputedEdge {
  edge: DagEdge;
  from: PositionedNode;
  to: PositionedNode;
  path: string;
  labelX: number;
  labelY: number;
  anchorY: number;
  isLinear: boolean;
}

const BASE_VIEWBOX_W = 920;
const BASE_VIEWBOX_H = 300;
const NODE_W = 178;
const NODE_H = 92;

function computeDagLayout(
  nodes: DagNode[],
  edges: DagEdge[]
): {
  positioned: PositionedNode[];
  computedEdges: ComputedEdge[];
  viewBoxW: number;
  viewBoxH: number;
} {
  const nodeIds = new Set(nodes.map((n) => n.id));
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  const layer = new Map<string, number>();

  for (const n of nodes) {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
    layer.set(n.id, 0);
  }

  for (const e of edges) {
    if (!nodeIds.has(e.from) || !nodeIds.has(e.to)) continue;
    adj.get(e.from)?.push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const n of nodes) {
    if ((inDegree.get(n.id) ?? 0) === 0) {
      queue.push(n.id);
    }
  }

  const topoOrder: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    topoOrder.push(current);
    const currentLayer = layer.get(current) ?? 0;
    for (const next of adj.get(current) ?? []) {
      const nextLayer = Math.max(layer.get(next) ?? 0, currentLayer + 1);
      layer.set(next, nextLayer);
      const deg = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, deg);
      if (deg === 0) {
        queue.push(next);
      }
    }
  }

  // Fallback for any disconnected/cyclic nodes
  for (const n of nodes) {
    if (!topoOrder.includes(n.id)) {
      topoOrder.push(n.id);
    }
  }

  const columns = new Map<number, DagNode[]>();
  let maxLayer = 0;
  for (const n of nodes) {
    const col = layer.get(n.id) ?? 0;
    maxLayer = Math.max(maxLayer, col);
    const list = columns.get(col) ?? [];
    list.push(n);
    columns.set(col, list);
  }

  const numLayers = Math.max(1, maxLayer + 1);
  const maxRowCount = Math.max(
    1,
    ...Array.from(columns.values()).map((colNodes) => colNodes.length)
  );
  const isAllSingleRow = Array.from(columns.values()).every(
    (colNodes) => colNodes.length === 1
  );

  const padX = numLayers <= 3 && isAllSingleRow ? 56 : 24;
  const minGapX = isAllSingleRow ? 84 : 176;
  const viewBoxW = Math.max(
    BASE_VIEWBOX_W,
    padX * 2 + numLayers * NODE_W + Math.max(0, numLayers - 1) * minGapX
  );
  const usableW = viewBoxW - 2 * padX - numLayers * NODE_W;
  const gapX = numLayers > 1 ? usableW / (numLayers - 1) : 0;

  const padY = 36;
  const minGapY = 64;
  const viewBoxH = Math.max(
    BASE_VIEWBOX_H,
    padY * 2 + maxRowCount * NODE_H + Math.max(0, maxRowCount - 1) * minGapY
  );

  const positionedMap = new Map<string, PositionedNode>();
  const positioned: PositionedNode[] = [];

  for (let col = 0; col < numLayers; col++) {
    const colNodes = columns.get(col) ?? [];
    const count = colNodes.length;
    const x =
      numLayers === 1
        ? (viewBoxW - NODE_W) / 2
        : padX + col * (NODE_W + gapX);

    const gapY =
      count > 1 ? (viewBoxH - 2 * padY - count * NODE_H) / (count - 1) : 0;

    colNodes.forEach((node, row) => {
      const y =
        count === 1
          ? (viewBoxH - NODE_H) / 2
          : padY + row * (NODE_H + gapY);
      const item: PositionedNode = { node, col, row, x, y };
      positioned.push(item);
      positionedMap.set(node.id, item);
    });
  }

  positioned.sort((a, b) => (a.col !== b.col ? a.col - b.col : a.row - b.row));

  const computedEdges: ComputedEdge[] = [];
  for (const edge of edges) {
    const from = positionedMap.get(edge.from);
    const to = positionedMap.get(edge.to);
    if (!from || !to) continue;

    const x1 = from.x + NODE_W;
    const y1 = from.y + NODE_H / 2;
    const x2 = to.x;
    const y2 = to.y + NODE_H / 2;

    const dx = Math.max(32, (x2 - x1) * 0.5);
    const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const isSameRow = Math.abs(y1 - y2) < 2;
    const isLinear = isAllSingleRow && isSameRow;

    // Offset branching labels vertically clear of their Bezier curves and nodes
    const branchLabelY =
      y2 < y1 - 4 ? midY - 24 : y2 > y1 + 4 ? midY + 24 : midY - 20;

    computedEdges.push({
      edge,
      from,
      to,
      path,
      labelX: midX,
      labelY: isLinear ? 74 : branchLabelY,
      anchorY: midY,
      isLinear,
    });
  }

  return { positioned, computedEdges, viewBoxW, viewBoxH };
}

export function ArchitectureDagCanvas({
  system,
  selectedNodeId,
  onSelectNode,
}: ArchitectureDagCanvasProps) {
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const { positioned, computedEdges, viewBoxW, viewBoxH } = useMemo(
    () => computeDagLayout(system.dag.nodes, system.dag.edges),
    [system.dag.nodes, system.dag.edges]
  );

  const handleNodeKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number,
    nodeId: string
  ) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = positioned[(index + 1) % positioned.length];
      if (next) {
        onSelectNode(next.node.id);
        buttonRefs.current[next.node.id]?.focus();
      }
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev =
        positioned[(index - 1 + positioned.length) % positioned.length];
      if (prev) {
        onSelectNode(prev.node.id);
        buttonRefs.current[prev.node.id]?.focus();
      }
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectNode(nodeId);
    }
  };

  return (
    <div className="hidden md:block rounded-md border border-border-subtle bg-surface p-4">
      <style>{`
        @keyframes dagEdgePulse {
          from { stroke-dashoffset: 24; }
          to { stroke-dashoffset: 0; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .dag-edge-pulse {
            animation: dagEdgePulse 1.1s linear infinite;
          }
        }
      `}</style>

      <div className="mb-3 flex items-center justify-between gap-4 border-b border-border-subtle pb-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-text-secondary">
          <span className="text-signal-primary">{system.code}</span>
          <span>TOPOLOGY_DAG</span>
          <span className="text-text-muted">·</span>
          <span className="tabular-nums text-text-muted">
            {system.dag.nodes.length} nodes / {system.dag.edges.length} edges
          </span>
        </div>
        <div className="font-mono text-[11px] text-text-muted">
          ←/→ navigate · click to inspect
        </div>
      </div>

      <div className="w-full overflow-hidden rounded border border-border-subtle bg-canvas">
        <svg
          viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
          className="block h-auto w-full select-none"
          role="region"
          aria-label={`${system.name} architecture graph`}
        >
          <defs>
            <pattern
              id={`dag-grid-${system.slug}`}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="0.75"
              />
            </pattern>
            <marker
              id={`arrow-idle-${system.slug}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--border-strong)" />
            </marker>
            <marker
              id={`arrow-active-${system.slug}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--signal-primary)" />
            </marker>
          </defs>

          <rect
            width={viewBoxW}
            height={viewBoxH}
            fill={`url(#dag-grid-${system.slug})`}
          />

          {/* Edges */}
          {computedEdges.map((item) => {
            const isHighlighted =
              selectedNodeId === item.edge.from ||
              selectedNodeId === item.edge.to;
            const labelText = item.edge.label;
            const pillW = Math.max(72, labelText.length * 6.1 + 16);

            return (
              <g key={`${item.edge.from}-${item.edge.to}`}>
                <path
                  d={item.path}
                  fill="none"
                  stroke={
                    isHighlighted
                      ? 'var(--signal-primary)'
                      : 'var(--border-strong)'
                  }
                  strokeWidth={isHighlighted ? 2 : 1.5}
                  markerEnd={`url(#${
                    isHighlighted
                      ? `arrow-active-${system.slug}`
                      : `arrow-idle-${system.slug}`
                  })`}
                />
                {isHighlighted && (
                  <path
                    d={item.path}
                    fill="none"
                    stroke="var(--bg-canvas)"
                    strokeOpacity="0.45"
                    strokeWidth={2}
                    strokeDasharray="6 6"
                    className="dag-edge-pulse"
                  />
                )}
                {item.isLinear && (
                  <line
                    x1={item.labelX}
                    y1={item.labelY + 11}
                    x2={item.labelX}
                    y2={item.anchorY - 2}
                    stroke={
                      isHighlighted
                        ? 'var(--signal-primary)'
                        : 'var(--border-strong)'
                    }
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                )}
                <rect
                  x={item.labelX - pillW / 2}
                  y={item.labelY - 10}
                  width={pillW}
                  height={20}
                  rx={4}
                  fill="var(--bg-surface)"
                  stroke={
                    isHighlighted
                      ? 'var(--signal-primary)'
                      : 'var(--border-subtle)'
                  }
                  strokeWidth="1"
                />
                <text
                  x={item.labelX}
                  y={item.labelY + 3.5}
                  textAnchor="middle"
                  fill={
                    isHighlighted
                      ? 'var(--signal-primary)'
                      : 'var(--text-secondary)'
                  }
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                  }}
                >
                  {labelText}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {positioned.map((item, idx) => {
            const isSelected = selectedNodeId === item.node.id;
            return (
              <foreignObject
                key={item.node.id}
                x={item.x}
                y={item.y}
                width={NODE_W}
                height={NODE_H}
              >
                <button
                  ref={(el) => {
                    buttonRefs.current[item.node.id] = el;
                  }}
                  type="button"
                  data-testid={`dag-node-${item.node.id}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectNode(item.node.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, idx, item.node.id)}
                  className={`flex h-full w-full flex-col justify-between rounded-md border p-2.5 text-left transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] ${
                    isSelected
                      ? 'border-signal-primary bg-elevated text-text-primary'
                      : 'border-border-strong bg-surface text-text-primary hover:border-signal-primary'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                        isSelected
                          ? 'bg-signal-primary text-canvas font-semibold'
                          : 'bg-elevated text-text-secondary'
                      }`}
                    >
                      {item.node.stage}
                    </span>
                    <span className="font-mono text-[11px] text-signal-primary tabular-nums">
                      {item.node.latencyMs} ms
                    </span>
                  </div>
                  <div className="line-clamp-2 text-xs font-medium leading-snug text-text-primary">
                    {item.node.label}
                  </div>
                </button>
              </foreignObject>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
