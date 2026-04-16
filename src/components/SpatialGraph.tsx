import { useRef, useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { nodes, nodeMap } from '../data/nodes';
import { edges } from '../data/edges';
import { appliedExampleMap } from '../data/appliedExample';
import type { Selection, ArchNode } from '../lib/types';

interface Props {
  selection: Selection | null;
  onSelect: (sel: Selection | null) => void;
  appliedMode: boolean;
  highlightedNodes: Set<string>;
  highlightedEdges: Set<string>;
}

/* ── Radial layout positions (governed overlap at center) ── */
const CX = 480;
const CY = 360;

function spatialPosition(node: ArchNode): { x: number; y: number } {
  // Governed overlap at dead center
  if (node.id === 'governed-overlap') return { x: CX, y: CY };

  // Rigid nodes in upper arc
  const rigidNodes = ['domain-ontologies', 'invariant-core', 'kg-operational'];
  const rigidIdx = rigidNodes.indexOf(node.id);
  if (rigidIdx >= 0) {
    const angle = -Math.PI / 2 + (rigidIdx - 1) * 0.7;
    const r = 240;
    return { x: CX + Math.cos(angle) * r, y: CY + Math.sin(angle) * r * 0.75 };
  }

  // Tension nodes in lower arc
  const tensionNodes = ['living-layer', 'reality-bus', 'agent-fork-ports'];
  const tensionIdx = tensionNodes.indexOf(node.id);
  if (tensionIdx >= 0) {
    const angle = Math.PI / 2 + (tensionIdx - 1) * 0.7;
    const r = 240;
    return { x: CX + Math.cos(angle) * r, y: CY + Math.sin(angle) * r * 0.75 };
  }

  // Perspective zones on sides
  if (node.id === 'perspective-zone-left') return { x: CX - 200, y: CY };
  if (node.id === 'perspective-zone-right') return { x: CX + 200, y: CY };

  return { x: CX, y: CY };
}

function nodeColor(type: string) {
  switch (type) {
    case 'rigid': case 'operational': return '#d4a843';
    case 'tension': case 'transport': return '#3dd8e0';
    case 'meta': return '#9b6dff';
    case 'perspective': return '#c084fc';
    default: return '#64748b';
  }
}

function edgeColor(style: string) {
  switch (style) {
    case 'rigid': return '#d4a843';
    case 'tension': return '#3dd8e0';
    case 'meta': return '#9b6dff';
    default: return '#475569';
  }
}

export default function SpatialGraph({ selection, onSelect, appliedMode, highlightedNodes, highlightedEdges }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 960, h: 720 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0, vx: 0, vy: 0 });

  const hasSelection = selection !== null;

  /* ── Pan & Zoom ─────────────────────────────────────────── */
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.08 : 0.93;
    setViewBox(prev => {
      const newW = prev.w * factor;
      const newH = prev.h * factor;
      const dx = (prev.w - newW) / 2;
      const dy = (prev.h - newH) / 2;
      return { x: prev.x + dx, y: prev.y + dy, w: newW, h: newH };
    });
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    panStart.current = { x: e.clientX, y: e.clientY, vx: viewBox.x, vy: viewBox.y };
  }, [viewBox]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = viewBox.w / rect.width;
    const scaleY = viewBox.h / rect.height;
    const dx = (e.clientX - panStart.current.x) * scaleX;
    const dy = (e.clientY - panStart.current.y) * scaleY;
    setViewBox(prev => ({
      ...prev,
      x: panStart.current.vx - dx,
      y: panStart.current.vy - dy,
    }));
  }, [isPanning, viewBox.w, viewBox.h]);

  const handleMouseUp = useCallback(() => setIsPanning(false), []);

  useEffect(() => {
    const up = () => setIsPanning(false);
    window.addEventListener('mouseup', up);
    return () => window.removeEventListener('mouseup', up);
  }, []);

  const resetView = useCallback(() => setViewBox({ x: 0, y: 0, w: 960, h: 720 }), []);

  return (
    <div className="relative w-full h-full">
      {/* Reset button */}
      <button
        onClick={resetView}
        className="absolute top-3 right-3 z-10 px-3 py-1.5 text-[11px] font-mono text-text-muted bg-bg-card/80 border border-border rounded-md hover:text-text-primary hover:border-border-active transition-colors backdrop-blur-sm"
      >
        Reset View
      </button>

      <svg
        ref={svgRef}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        className="w-full h-full"
        style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onClick={() => onSelect(null)}
      >
        <defs>
          <filter id="sp-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <radialGradient id="center-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#9b6dff" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#9b6dff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Central glow */}
        <circle cx={CX} cy={CY} r={180} fill="url(#center-grad)" />

        {/* Orbital rings */}
        <circle cx={CX} cy={CY} r={240} fill="none" stroke="#1e293b" strokeWidth={0.5} strokeDasharray="2 6" />
        <circle cx={CX} cy={CY} r={120} fill="none" stroke="#1e293b" strokeWidth={0.5} strokeDasharray="2 6" />

        {/* ── Edges ───────────────────────────────────── */}
        {edges.map(edge => {
          const src = nodeMap.get(edge.source);
          const tgt = nodeMap.get(edge.target);
          if (!src || !tgt) return null;

          const sp = spatialPosition(src);
          const tp = spatialPosition(tgt);
          const color = edgeColor(edge.style);
          const selected = selection?.type === 'edge' && selection.id === edge.id;
          const highlighted = highlightedEdges.has(edge.id);
          const dimmed = hasSelection && !selected && !highlighted;
          const isDashed = edge.style !== 'rigid';

          // Curved path through center influence
          const mx = (sp.x + tp.x) / 2 + (CX - (sp.x + tp.x) / 2) * 0.15;
          const my = (sp.y + tp.y) / 2 + (CY - (sp.y + tp.y) / 2) * 0.15;
          const path = `M ${sp.x} ${sp.y} Q ${mx} ${my}, ${tp.x} ${tp.y}`;

          return (
            <g key={edge.id}
              onClick={(e) => { e.stopPropagation(); onSelect({ type: 'edge', id: edge.id }); }}
              style={{ cursor: 'pointer' }}>
              <path d={path} fill="none" stroke="transparent" strokeWidth={12} />
              {(selected || highlighted) && (
                <path d={path} fill="none" stroke={color} strokeWidth={4}
                  strokeOpacity={0.2} strokeLinecap="round" />
              )}
              <motion.path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={selected ? 2 : 1}
                strokeDasharray={isDashed ? '5 4' : 'none'}
                strokeLinecap="round"
                initial={false}
                animate={{ strokeOpacity: dimmed ? 0.08 : selected ? 0.9 : 0.35 }}
                transition={{ duration: 0.3 }}
              />
              {(selected || highlighted) && (
                <circle r={2.5} fill={color} opacity={0.7}>
                  <animateMotion dur="2.5s" repeatCount="indefinite" path={path} />
                </circle>
              )}
            </g>
          );
        })}

        {/* ── Nodes ───────────────────────────────────── */}
        {nodes.map(node => {
          const pos = spatialPosition(node);
          const color = nodeColor(node.type);
          const selected = selection?.type === 'node' && selection.id === node.id;
          const highlighted = highlightedNodes.has(node.id);
          const dimmed = hasSelection && !selected && !highlighted;
          const isCenter = node.id === 'governed-overlap';
          const isPZ = node.type === 'perspective';
          const r = isCenter ? 55 : isPZ ? 36 : 42;

          const applied = appliedMode ? appliedExampleMap.get(node.id) : null;
          const displayName = applied?.appliedName?.split('·')[0]?.trim() ?? node.name;

          return (
            <g key={node.id}
              onClick={(e) => { e.stopPropagation(); onSelect({ type: 'node', id: node.id }); }}
              style={{ cursor: 'pointer' }}>
              {/* Glow */}
              {(selected || highlighted) && (
                <circle cx={pos.x} cy={pos.y} r={r + 8}
                  fill={color} opacity={0.12} filter="url(#sp-glow)" />
              )}
              {/* Breathing ring for center */}
              {isCenter && (
                <motion.circle
                  cx={pos.x} cy={pos.y} r={r + 8}
                  fill="none" stroke={color} strokeWidth={0.5}
                  strokeDasharray="3 3"
                  animate={{
                    r: [r + 6, r + 14, r + 6],
                    strokeOpacity: [0.15, 0.4, 0.15],
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
              {/* Node circle */}
              <circle cx={pos.x} cy={pos.y} r={r}
                fill={`${color}10`}
                stroke={color}
                strokeWidth={selected ? 2.5 : isPZ ? 0.8 : 1.2}
                strokeDasharray={isPZ || isCenter ? '3 3' : 'none'}
                opacity={dimmed ? 0.25 : 1}
              />
              {/* Label */}
              <text x={pos.x} y={pos.y - (isCenter ? 5 : 3)}
                textAnchor="middle" fill={color}
                fontSize={isCenter ? 9 : 8.5} fontWeight={600}
                letterSpacing="0.06em" opacity={dimmed ? 0.25 : 0.9}
                style={{ fontVariant: 'small-caps', textTransform: 'uppercase' }}>
                {displayName.length > 16 ? displayName.slice(0, 16) + '…' : displayName}
              </text>
              {/* Sublabel */}
              <text x={pos.x} y={pos.y + (isCenter ? 10 : 10)}
                textAnchor="middle" fill="#94a3b8"
                fontSize={7} opacity={dimmed ? 0.15 : 0.45}>
                {node.subtitle}
              </text>
              {/* Type indicator */}
              <text x={pos.x} y={pos.y + 22}
                textAnchor="middle" fill={color}
                fontSize={6} fontWeight={500} opacity={dimmed ? 0.1 : 0.3}
                style={{ fontFamily: 'var(--font-mono)' }}>
                {node.type}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
