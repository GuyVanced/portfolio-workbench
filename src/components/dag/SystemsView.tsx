import { getSystemBySlug, portfolioContent } from '../../data/content';
import { useWorkbench } from '../../state/workbenchStore';
import { ArchitectureDagCanvas } from './ArchitectureDagCanvas';
import { MobilePipelineFallback } from './MobilePipelineFallback';
import { NodeInspectorDrawer } from './NodeInspectorDrawer';
import { SystemSelectorBar } from './SystemSelectorBar';

export function SystemsView() {
  const {
    selectedSystemSlug,
    selectedDagNodeId,
    selectSystem,
    selectDagNode,
    setView,
  } = useWorkbench();

  const system = getSystemBySlug(selectedSystemSlug);
  const selectedNode =
    system.dag.nodes.find((n) => n.id === selectedDagNodeId) ??
    system.dag.nodes[0];

  const totalLatencyMs = system.dag.nodes.reduce(
    (sum, node) => sum + node.latencyMs,
    0
  );

  return (
    <section
      aria-label="System architecture workbench"
      className="flex flex-col gap-5"
    >
      {/* Header */}
      <header className="flex flex-col gap-3 border-b border-border-subtle pb-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-signal-primary">{system.code}</span>
            <span className="text-text-muted">/</span>
            <span className="text-text-secondary">{system.status}</span>
            <span className="text-text-muted">·</span>
            <span className="tabular-nums text-text-muted">{system.year}</span>
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary md:text-2xl">
            {system.name}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">{system.tagline}</p>
        </div>

        <div className="flex shrink-0 items-center gap-3 font-mono text-xs">
          <div className="rounded border border-border-subtle bg-surface px-3 py-1.5">
            <span className="text-text-muted">stage_sum </span>
            <span className="font-medium text-signal-primary tabular-nums">
              {totalLatencyMs} ms
            </span>
          </div>
        </div>
      </header>

      {/* System Selector */}
      <SystemSelectorBar
        systems={portfolioContent.systems}
        activeSlug={system.slug}
        onSelect={selectSystem}
      />

      {/* Responsive Split: DAG Canvas + Node Inspector */}
      <div
        id="dag-tabpanel"
        role="tabpanel"
        aria-labelledby={`system-tab-${system.slug}`}
        className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.25fr_1fr]"
      >
        <div className="min-w-0">
          <ArchitectureDagCanvas
            system={system}
            selectedNodeId={selectedNode?.id ?? null}
            onSelectNode={(nodeId) => selectDagNode(nodeId)}
          />
          <MobilePipelineFallback
            system={system}
            selectedNodeId={selectedNode?.id ?? null}
            onSelectNode={(nodeId) => selectDagNode(nodeId)}
          />
        </div>

        {selectedNode && (
          <NodeInspectorDrawer
            system={system}
            node={selectedNode}
            onReplayTrace={() => setView('traces')}
          />
        )}
      </div>
    </section>
  );
}
