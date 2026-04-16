import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, HelpCircle, X } from 'lucide-react';

const sections = [
  {
    title: 'How to Read This',
    content: `This is a tensegrity architecture — a structural model where stability arises from the balance of rigid and tension members, not from a single monolithic frame.

The upper layer (gold) contains rigid, load-bearing components: formal domain ontologies, a shared invariant core, and operational query surfaces.

The lower layer (cyan) contains tension members: living versioned state, realtime event propagation, and agent/fork interfaces.

The center (purple) is the governed overlap — where different domain models interact under explicit rules, without being collapsed into a single schema.`,
  },
  {
    title: 'Why Not a Single Ontology',
    content: `Traditional knowledge architectures attempt to unify all concepts into one master schema. This fails at scale because:

\u2022 Domains have genuinely different concepts that resist unification
\u2022 A universal schema becomes a political bottleneck
\u2022 Edge cases multiply until the schema is either too rigid or too vague

Tensegrity takes a different approach: each domain retains sovereign control. The governed overlap mediates between them — detecting where they touch, mapping how they differ, and enabling scoped interoperability without forced unification.

Truth is negotiated through structured relation, not flattened into a single schema.`,
  },
  {
    title: 'Where Tension Creates Stability',
    content: `In physical tensegrity, rigid bars "float" within tension cables. Remove the tension and the structure collapses.

\u2022 Rigid members (ontologies, invariant core) provide structural definition
\u2022 Tension members (living layer, realtime bus, agent ports) provide adaptive responsiveness
\u2022 Governed overlap sits at the center of this tension network

If you remove tension members, rigid structures become brittle. If you remove rigid members, tension members have nothing to push against.

Stability emerges from the dynamic balance between structure and adaptation.`,
  },
];

export default function GuidedInfo() {
  const [isOpen, setIsOpen] = useState(false);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <div className="absolute bottom-2 left-3 z-40">
      {/* Toggle button */}
      {!isOpen && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-mono text-text-muted bg-bg-panel/80 border border-border hover:text-text-secondary hover:border-border-active transition-colors backdrop-blur-sm"
        >
          <HelpCircle size={12} />
          How to read this
        </motion.button>
      )}

      {/* Expanded panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-[340px] bg-bg-panel/95 backdrop-blur-xl border border-border rounded-lg overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-border">
              <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">Guide</span>
              <button onClick={() => { setIsOpen(false); setOpenIdx(null); }}
                className="p-1 text-text-muted hover:text-text-primary transition-colors">
                <X size={12} />
              </button>
            </div>

            {sections.map((section, i) => (
              <div key={i} className={i > 0 ? 'border-t border-border/50' : ''}>
                <button
                  onClick={() => setOpenIdx(openIdx === i ? null : i)}
                  className="w-full flex items-center justify-between px-4 py-2 text-left group"
                >
                  <span className="text-[11px] font-medium text-text-secondary group-hover:text-text-primary transition-colors tracking-wide">
                    {section.title}
                  </span>
                  {openIdx === i
                    ? <ChevronUp size={13} className="text-text-muted" />
                    : <ChevronDown size={13} className="text-text-muted" />
                  }
                </button>
                <AnimatePresence>
                  {openIdx === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-3 text-[11.5px] leading-relaxed text-text-secondary whitespace-pre-line max-h-[220px] overflow-y-auto">
                        {section.content}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
