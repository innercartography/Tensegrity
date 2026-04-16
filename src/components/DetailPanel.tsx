import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { nodeMap } from '../data/nodes';
import { edgeMap } from '../data/edges';
import { appliedExampleMap } from '../data/appliedExample';
import type { Selection } from '../lib/types';

interface Props {
  selection: Selection | null;
  onClose: () => void;
  appliedMode: boolean;
}

function TypeBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    rigid: 'bg-rigid/15 text-rigid border-rigid/30',
    tension: 'bg-tension/15 text-tension border-tension/30',
    transport: 'bg-tension/15 text-tension border-tension/30',
    meta: 'bg-meta/15 text-meta border-meta/30',
    perspective: 'bg-perspective/15 text-perspective border-perspective/30',
    operational: 'bg-rigid/15 text-rigid border-rigid/30',
  };
  return (
    <span className={`inline-block px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider border rounded ${colors[type] ?? 'bg-border text-text-muted border-border-active'}`}>
      {type}
    </span>
  );
}

function StyleBadge({ style }: { style: string }) {
  const colors: Record<string, string> = {
    rigid: 'bg-rigid/15 text-rigid border-rigid/30',
    tension: 'bg-tension/15 text-tension border-tension/30',
    meta: 'bg-meta/15 text-meta border-meta/30',
  };
  return (
    <span className={`inline-block px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider border rounded ${colors[style] ?? 'bg-border text-text-muted border-border-active'}`}>
      {style}
    </span>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h4 className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-text-muted mb-1.5">
        {title}
      </h4>
      <div className="text-[13px] leading-relaxed text-text-secondary">
        {children}
      </div>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1 text-[13px] leading-relaxed text-text-secondary">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-text-muted mt-0.5 shrink-0">›</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function DetailPanel({ selection, onClose, appliedMode }: Props) {
  return (
    <AnimatePresence>
      {selection && (
        <motion.div
          key="panel"
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="absolute top-0 right-0 h-full w-[380px] bg-bg-panel/95 backdrop-blur-xl border-l border-border overflow-y-auto z-50"
        >
          <div className="p-5">
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-border/50 transition-colors"
            >
              <X size={16} />
            </button>

            {selection.type === 'node' ? (
              <NodeDetail nodeId={selection.id} appliedMode={appliedMode} />
            ) : (
              <EdgeDetail edgeId={selection.id} />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NodeDetail({ nodeId, appliedMode }: { nodeId: string; appliedMode: boolean }) {
  const node = nodeMap.get(nodeId);
  if (!node) return null;

  const applied = appliedMode ? appliedExampleMap.get(nodeId) : null;

  return (
    <div>
      {/* Header */}
      <div className="mb-5 pr-8">
        <div className="flex items-center gap-2 mb-2">
          <TypeBadge type={node.type} />
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">
            {node.layer} layer
          </span>
        </div>
        <h3 className="text-lg font-semibold text-text-primary tracking-tight leading-tight">
          {node.name}
        </h3>
        <p className="text-xs text-text-muted mt-1 font-mono">{node.subtitle}</p>
        {applied && (
          <div className="mt-2 px-3 py-2 rounded bg-meta/5 border border-meta/15">
            <p className="text-[10px] font-mono text-meta uppercase tracking-wider mb-1">Applied example</p>
            <p className="text-sm text-text-primary font-medium">{applied.appliedName}</p>
          </div>
        )}
      </div>

      <div className="border-t border-border pt-4">
        <Section title="Definition">
          <p>{node.definition}</p>
        </Section>

        <Section title="Role in Architecture">
          <p>{node.role}</p>
        </Section>

        <Section title="Inputs">
          <BulletList items={node.inputs} />
        </Section>

        <Section title="Outputs">
          <BulletList items={node.outputs} />
        </Section>

        <Section title="Why It Matters">
          <p className="text-text-primary/90 italic">{node.whyItMatters}</p>
        </Section>

        <Section title="Example">
          <p>{applied?.appliedExample ?? node.example}</p>
        </Section>

        <Section title="Related Nodes">
          <div className="flex flex-wrap gap-1.5">
            {node.relatedNodes.map(id => {
              const related = nodeMap.get(id);
              return related ? (
                <span key={id} className="text-[11px] px-2 py-0.5 rounded bg-bg-card text-text-secondary border border-border">
                  {related.name}
                </span>
              ) : null;
            })}
          </div>
        </Section>
      </div>
    </div>
  );
}

function EdgeDetail({ edgeId }: { edgeId: string }) {
  const edge = edgeMap.get(edgeId);
  if (!edge) return null;

  const sourceNode = nodeMap.get(edge.source);
  const targetNode = nodeMap.get(edge.target);

  return (
    <div>
      {/* Header */}
      <div className="mb-5 pr-8">
        <div className="flex items-center gap-2 mb-2">
          <StyleBadge style={edge.style} />
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">
            {edge.relation.replace(/-/g, ' ')}
          </span>
        </div>
        <h3 className="text-lg font-semibold text-text-primary tracking-tight">
          {edge.label}
        </h3>
        <div className="flex items-center gap-2 mt-2 text-xs text-text-muted font-mono">
          <span>{sourceNode?.name ?? edge.source}</span>
          <span className="text-text-muted/40">{edge.bidirectional ? '↔' : '→'}</span>
          <span>{targetNode?.name ?? edge.target}</span>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <Section title="Description">
          <p>{edge.description}</p>
        </Section>

        <Section title="What Flows Across">
          <p>{edge.whatFlows}</p>
        </Section>

        <Section title="Why It Exists">
          <p>{edge.whyItExists}</p>
        </Section>

        <Section title="Failure Mode">
          <p className="text-red-400/80 italic">{edge.failureMode}</p>
        </Section>
      </div>
    </div>
  );
}
