import { useState, useMemo, useCallback } from 'react';
import DiagramView from './components/DiagramView';
import SpatialGraph from './components/SpatialGraph';
import DetailPanel from './components/DetailPanel';
import Legend from './components/Legend';
import ModeToggle from './components/ModeToggle';
import GuidedInfo from './components/GuidedInfo';
import { edges } from './data/edges';
import { nodeMap } from './data/nodes';
import { appliedScenario } from './data/appliedExample';
import type { ViewMode, Selection } from './lib/types';

export default function App() {
  const [mode, setMode] = useState<ViewMode>('diagram');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [appliedMode, setAppliedMode] = useState(false);

  /* ── Compute highlighted nodes/edges when something is selected ── */
  const { highlightedNodes, highlightedEdges } = useMemo(() => {
    const hn = new Set<string>();
    const he = new Set<string>();

    if (!selection) return { highlightedNodes: hn, highlightedEdges: he };

    if (selection.type === 'node') {
      const node = nodeMap.get(selection.id);
      if (node) {
        // Highlight connected edges and their other endpoints
        edges.forEach(e => {
          if (e.source === selection.id || e.target === selection.id) {
            he.add(e.id);
            hn.add(e.source === selection.id ? e.target : e.source);
          }
        });
        // Also highlight related nodes
        node.relatedNodes.forEach(id => hn.add(id));
      }
    } else if (selection.type === 'edge') {
      const edge = edges.find(e => e.id === selection.id);
      if (edge) {
        hn.add(edge.source);
        hn.add(edge.target);
      }
    }

    return { highlightedNodes: hn, highlightedEdges: he };
  }, [selection]);

  const handleSelect = useCallback((sel: Selection | null) => {
    setSelection(sel);
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-bg-primary bg-grid">
      {/* ── Header ──────────────────────────────────── */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-bg-panel/40 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-[13px] font-semibold tracking-[0.18em] text-text-primary uppercase"
              style={{ fontVariant: 'small-caps' }}>
              Structural Model
            </h1>
            <p className="text-[10px] tracking-[0.1em] text-text-muted mt-0.5">
              Tensegrity as Knowledge Architecture
            </p>
          </div>
          {appliedMode && (
            <div className="hidden md:flex items-center gap-2 pl-6 border-l border-border">
              <div className="w-1.5 h-1.5 rounded-full bg-meta animate-pulse" />
              <span className="text-[10px] font-mono text-meta">
                {appliedScenario.title}
              </span>
            </div>
          )}
        </div>
        <ModeToggle mode={mode} onModeChange={setMode} />
      </header>

      {/* ── Main visualization area ─────────────────── */}
      <div className="flex-1 relative overflow-hidden">
        {mode === 'diagram' ? (
          <div className="w-full h-full flex items-center justify-center p-4">
            <DiagramView
              selection={selection}
              onSelect={handleSelect}
              appliedMode={appliedMode}
              highlightedNodes={highlightedNodes}
              highlightedEdges={highlightedEdges}
            />
          </div>
        ) : (
          <SpatialGraph
            selection={selection}
            onSelect={handleSelect}
            appliedMode={appliedMode}
            highlightedNodes={highlightedNodes}
            highlightedEdges={highlightedEdges}
          />
        )}

        {/* Detail panel (overlays on right) */}
        <DetailPanel
          selection={selection}
          onClose={() => setSelection(null)}
          appliedMode={appliedMode}
        />

        {/* Guided info (overlays on bottom-left) */}
        <GuidedInfo />
      </div>

      {/* ── Legend / footer ──────────────────────────── */}
      <Legend
        appliedMode={appliedMode}
        onToggleApplied={() => setAppliedMode(m => !m)}
      />
    </div>
  );
}
