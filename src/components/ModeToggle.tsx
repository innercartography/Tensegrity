import type { ViewMode } from '../lib/types';

interface Props {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

export default function ModeToggle({ mode, onModeChange }: Props) {
  return (
    <div className="flex items-center bg-bg-card rounded-md border border-border overflow-hidden">
      <ToggleButton
        label="Diagram"
        active={mode === 'diagram'}
        onClick={() => onModeChange('diagram')}
      />
      <div className="w-px h-5 bg-border" />
      <ToggleButton
        label="Spatial"
        active={mode === 'spatial'}
        onClick={() => onModeChange('spatial')}
      />
    </div>
  );
}

function ToggleButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-1.5 text-[11px] font-mono tracking-wider uppercase transition-all duration-200
        ${active
          ? 'bg-border/50 text-text-primary'
          : 'text-text-muted hover:text-text-secondary'
        }
      `}
    >
      {label}
    </button>
  );
}
