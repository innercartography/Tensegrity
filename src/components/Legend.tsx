interface Props {
  appliedMode: boolean;
  onToggleApplied: () => void;
}

function LegendItem({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={28} height={2} className="shrink-0">
        <line x1={0} y1={1} x2={28} y2={1}
          stroke={color} strokeWidth={2}
          strokeDasharray={dashed ? '4 3' : 'none'}
          strokeLinecap="round" />
      </svg>
      <span className="text-[11px] text-text-secondary tracking-wide">{label}</span>
    </div>
  );
}

function SymbolItem({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-7 flex justify-center shrink-0">{children}</div>
      <span className="text-[11px] text-text-secondary tracking-wide">{label}</span>
    </div>
  );
}

export default function Legend({ appliedMode, onToggleApplied }: Props) {
  return (
    <div className="flex items-center justify-between px-6 py-3 bg-bg-panel/60 border-t border-border backdrop-blur-sm">
      {/* Legend items */}
      <div className="flex items-center gap-6 flex-wrap">
        <LegendItem color="#d4a843" label="Rigid members — domain ontologies & invariant structure" />
        <LegendItem color="#3dd8e0" label="Tension members — living & realtime layers" dashed />
        <SymbolItem label="Metaontological spaces — governed overlap zones">
          <svg width={14} height={14}>
            <circle cx={7} cy={7} r={6} fill="none" stroke="#9b6dff" strokeWidth={1}
              strokeDasharray="2 2" />
          </svg>
        </SymbolItem>
      </div>

      {/* Applied example toggle */}
      <button
        onClick={onToggleApplied}
        className={`
          flex items-center gap-2 px-3.5 py-1.5 rounded-md text-[11px] font-mono
          transition-all duration-200 border shrink-0
          ${appliedMode
            ? 'bg-meta/10 text-meta border-meta/30 hover:bg-meta/15'
            : 'bg-bg-card text-text-muted border-border hover:text-text-secondary hover:border-border-active'
          }
        `}
      >
        <svg width={10} height={10} className="shrink-0">
          <rect x={1} y={1} width={8} height={8} rx={2}
            fill={appliedMode ? '#9b6dff' : 'none'}
            stroke={appliedMode ? '#9b6dff' : '#64748b'}
            strokeWidth={1.5} />
        </svg>
        Applied Example: Building Ops
      </button>
    </div>
  );
}
