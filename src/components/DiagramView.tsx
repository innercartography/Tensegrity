import { useCallback, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { nodes, nodeMap } from '../data/nodes';
import { edges } from '../data/edges';
import { appliedExampleMap } from '../data/appliedExample';
import type { Selection, ArchNode, ArchEdge } from '../lib/types';

interface Props {
  selection: Selection | null;
  onSelect: (sel: Selection | null) => void;
  appliedMode: boolean;
  highlightedNodes: Set<string>;
  highlightedEdges: Set<string>;
}

const NODE_W = 230;
const NODE_H = 68;
const CIRCLE_R = 72;
const PZ_R = 56;
const VB_W = 960;
const VB_H = 680;

/* ── color helpers ────────────────────────────────────────── */
function nodeColor(n: ArchNode) {
  switch (n.type) {
    case 'rigid': return { stroke: '#d4a843', fill: 'rgba(212,168,67,0.08)', glow: 'rgba(212,168,67,0.25)' };
    case 'tension': return { stroke: '#3dd8e0', fill: 'rgba(61,216,224,0.08)', glow: 'rgba(61,216,224,0.25)' };
    case 'transport': return { stroke: '#3dd8e0', fill: 'rgba(61,216,224,0.08)', glow: 'rgba(61,216,224,0.25)' };
    case 'meta': return { stroke: '#9b6dff', fill: 'rgba(155,109,255,0.10)', glow: 'rgba(155,109,255,0.3)' };
    case 'perspective': return { stroke: '#c084fc', fill: 'rgba(192,132,252,0.06)', glow: 'rgba(192,132,252,0.25)' };
    case 'operational': return { stroke: '#d4a843', fill: 'rgba(212,168,67,0.08)', glow: 'rgba(212,168,67,0.25)' };
    default: return { stroke: '#64748b', fill: 'rgba(100,116,139,0.08)', glow: 'rgba(100,116,139,0.2)' };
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

/* ── edge path calculation ────────────────────────────────── */
function getEdgePath(edge: ArchEdge): string {
  const src = nodeMap.get(edge.source);
  const tgt = nodeMap.get(edge.target);
  if (!src || !tgt) return '';

  const sx = src.position.x, sy = src.position.y;
  const tx = tgt.position.x, ty = tgt.position.y;

  // For horizontal same-row edges
  if (Math.abs(sy - ty) < 20) {
    const yOff = sy;
    const x1 = Math.min(sx, tx) + NODE_W / 2;
    const x2 = Math.max(sx, tx) - NODE_W / 2;
    return `M ${x1} ${yOff} L ${x2} ${yOff}`;
  }

  // For edges connecting to governed-overlap (center circle)
  if (tgt.id === 'governed-overlap' || src.id === 'governed-overlap') {
    const fromNode = tgt.id === 'governed-overlap' ? src : tgt;
    const toGO = tgt.id === 'governed-overlap';
    const fx = fromNode.position.x, fy = fromNode.position.y;
    const gx = 480, gy = 370;

    // Determine exit/entry points
    let startX = fx, startY = fy;
    let endX = gx, endY = gy;

    // Adjust start point based on node shape
    if (fromNode.type === 'perspective') {
      // Circle node — find point on circle border
      const angle = Math.atan2(gy - fy, gx - fx);
      startX = fx + Math.cos(angle) * PZ_R;
      startY = fy + Math.sin(angle) * PZ_R;
    } else {
      // Rect node — exit from bottom or top
      if (fy < gy) startY = fy + NODE_H / 2;
      else startY = fy - NODE_H / 2;
    }

    // End point on governed overlap circle border
    const angle2 = Math.atan2(startY - gy, startX - gx);
    endX = gx + Math.cos(angle2) * CIRCLE_R;
    endY = gy + Math.sin(angle2) * CIRCLE_R;

    if (!toGO) {
      [startX, startY, endX, endY] = [endX, endY, startX, startY];
    }

    // Create curved path
    const midY = (startY + endY) / 2;
    const cpx1 = startX;
    const cpx2 = endX;
    return `M ${startX} ${startY} C ${cpx1} ${midY}, ${cpx2} ${midY}, ${endX} ${endY}`;
  }

  // Perspective zone to rigid node
  if (src.type === 'perspective' || tgt.type === 'perspective') {
    const pzNode = src.type === 'perspective' ? src : tgt;
    const otherNode = src.type === 'perspective' ? tgt : src;
    const px = pzNode.position.x, py = pzNode.position.y;
    const ox = otherNode.position.x, oy = otherNode.position.y;

    const angle = Math.atan2(oy - py, ox - px);
    const sx2 = px + Math.cos(angle) * PZ_R;
    const sy2 = py + Math.sin(angle) * PZ_R;

    let ex = ox, ey = oy;
    if (oy < py) ey = oy + NODE_H / 2;
    else ey = oy - NODE_H / 2;

    const midY2 = (sy2 + ey) / 2;
    return `M ${sx2} ${sy2} C ${sx2} ${midY2}, ${ex} ${midY2}, ${ex} ${ey}`;
  }

  // Default: straight line
  return `M ${sx} ${sy} L ${tx} ${ty}`;
}

/* ── SVG filter definitions ───────────────────────────────── */
function SvgDefs() {
  return (
    <defs>
      <filter id="glow-gold" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feFlood floodColor="#d4a843" floodOpacity="0.4" />
        <feComposite in2="blur" operator="in" />
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feFlood floodColor="#3dd8e0" floodOpacity="0.4" />
        <feComposite in2="blur" operator="in" />
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="glow-purple" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feFlood floodColor="#9b6dff" floodOpacity="0.5" />
        <feComposite in2="blur" operator="in" />
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="glow-perspective" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feFlood floodColor="#c084fc" floodOpacity="0.35" />
        <feComposite in2="blur" operator="in" />
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>
  );
}

/* ── axis labels ──────────────────────────────────────────── */
function AxisLabels() {
  return (
    <g opacity={0.35}>
      {/* Left axis */}
      <text x={28} y={100} fill="#d4a843" fontSize={11} fontWeight={600}
        letterSpacing="0.16em" textAnchor="middle"
        transform="rotate(-90, 28, 100)" style={{ fontVariant: 'small-caps' }}>
        rigid
      </text>
      <text x={28} y={370} fill="#9b6dff" fontSize={11} fontWeight={600}
        letterSpacing="0.16em" textAnchor="middle"
        transform="rotate(-90, 28, 370)" style={{ fontVariant: 'small-caps' }}>
        meta
      </text>
      <text x={28} y={580} fill="#3dd8e0" fontSize={11} fontWeight={600}
        letterSpacing="0.16em" textAnchor="middle"
        transform="rotate(-90, 28, 580)" style={{ fontVariant: 'small-caps' }}>
        tension
      </text>
      {/* Axis line */}
      <line x1={46} y1={55} x2={46} y2={630} stroke="#1e293b" strokeWidth={1} />
      {/* Tick marks */}
      <line x1={42} y1={100} x2={50} y2={100} stroke="#d4a843" strokeWidth={1} opacity={0.5} />
      <line x1={42} y1={370} x2={50} y2={370} stroke="#9b6dff" strokeWidth={1} opacity={0.5} />
      <line x1={42} y1={580} x2={50} y2={580} stroke="#3dd8e0" strokeWidth={1} opacity={0.5} />
    </g>
  );
}

/* ── main component ───────────────────────────────────────── */
export default function DiagramView({ selection, onSelect, appliedMode, highlightedNodes, highlightedEdges }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  const isNodeSelected = useCallback(
    (id: string) => selection?.type === 'node' && selection.id === id,
    [selection]
  );
  const isEdgeSelected = useCallback(
    (id: string) => selection?.type === 'edge' && selection.id === id,
    [selection]
  );

  const hasSelection = selection !== null;

  const renderedEdges = useMemo(() =>
    edges.map(edge => {
      const path = getEdgePath(edge);
      const color = edgeColor(edge.style);
      const selected = isEdgeSelected(edge.id);
      const highlighted = highlightedEdges.has(edge.id);
      const dimmed = hasSelection && !selected && !highlighted;
      const isDashed = edge.style === 'tension' || edge.style === 'meta';

      return (
        <g key={edge.id}
          onClick={(e) => { e.stopPropagation(); onSelect({ type: 'edge', id: edge.id }); }}
          style={{ cursor: 'pointer' }}>
          {/* Hit area */}
          <path d={path} fill="none" stroke="transparent" strokeWidth={16} />
          {/* Glow on selection */}
          {(selected || highlighted) && (
            <path d={path} fill="none" stroke={color} strokeWidth={4}
              strokeOpacity={0.3} strokeLinecap="round" />
          )}
          {/* Main path */}
          <motion.path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={selected ? 2.5 : 1.5}
            strokeOpacity={dimmed ? 0.15 : selected ? 1 : 0.6}
            strokeDasharray={isDashed ? '6 4' : 'none'}
            strokeLinecap="round"
            initial={false}
            animate={{
              strokeOpacity: dimmed ? 0.15 : selected ? 1 : 0.6,
              strokeWidth: selected ? 2.5 : 1.5,
            }}
            transition={{ duration: 0.3 }}
          />
          {/* Animated flow dots for selected/highlighted edges */}
          {(selected || highlighted) && (
            <circle r={3} fill={color} opacity={0.8}>
              <animateMotion dur="2s" repeatCount="indefinite" path={path} />
            </circle>
          )}
          {/* Arrowhead hint */}
          {!edge.bidirectional && (
            <ArrowMarker path={path} color={color} dimmed={dimmed} />
          )}
        </g>
      );
    }),
    [edges, isEdgeSelected, hasSelection, highlightedEdges, onSelect]
  );

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className="w-full h-full"
      style={{ maxHeight: '100%' }}
      onClick={() => onSelect(null)}
    >
      <SvgDefs />
      <AxisLabels />

      {/* ── Layer region backgrounds ────────────────── */}
      <rect x={55} y={50} width={VB_W - 70} height={120} rx={6}
        fill="rgba(212,168,67,0.03)" stroke="rgba(212,168,67,0.08)" strokeWidth={0.5} />
      <rect x={55} y={510} width={VB_W - 70} height={120} rx={6}
        fill="rgba(61,216,224,0.03)" stroke="rgba(61,216,224,0.08)" strokeWidth={0.5} />

      {/* ── Edges ───────────────────────────────────── */}
      <g>{renderedEdges}</g>

      {/* ── Nodes ───────────────────────────────────── */}
      {nodes.map(node => {
        const colors = nodeColor(node);
        const selected = isNodeSelected(node.id);
        const highlighted = highlightedNodes.has(node.id);
        const dimmed = hasSelection && !selected && !highlighted;
        const applied = appliedMode ? appliedExampleMap.get(node.id) : null;

        const displayName = applied?.appliedName ?? node.name;
        const displaySub = applied?.appliedSubtitle ?? node.subtitle;

        if (node.id === 'governed-overlap') {
          return (
            <g key={node.id} data-node-id={node.id}
              onClick={(e) => { e.stopPropagation(); onSelect({ type: 'node', id: node.id }); }}
              style={{ cursor: 'pointer' }}>
              {/* Outer breathing ring */}
              <motion.circle
                cx={node.position.x} cy={node.position.y} r={CIRCLE_R + 12}
                fill="none" stroke={colors.stroke} strokeWidth={0.5}
                strokeDasharray="4 4" strokeOpacity={0.3}
                animate={{
                  r: [CIRCLE_R + 10, CIRCLE_R + 16, CIRCLE_R + 10],
                  strokeOpacity: [0.2, 0.5, 0.2],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* Glow circle */}
              <circle cx={node.position.x} cy={node.position.y} r={CIRCLE_R}
                fill={colors.fill} stroke="none"
                filter={selected || highlighted ? 'url(#glow-purple)' : undefined}
                opacity={dimmed ? 0.3 : 1} />
              {/* Main border */}
              <motion.circle
                cx={node.position.x} cy={node.position.y} r={CIRCLE_R}
                fill="none" stroke={colors.stroke}
                strokeWidth={selected ? 2.5 : 1.5}
                strokeDasharray="4 3"
                initial={false}
                animate={{ strokeOpacity: dimmed ? 0.2 : selected ? 1 : 0.7 }}
                transition={{ duration: 0.3 }}
              />
              {/* Labels */}
              <text x={node.position.x} y={node.position.y - 12}
                textAnchor="middle" fill={colors.stroke}
                fontSize={appliedMode ? 9 : 11.5} fontWeight={600}
                letterSpacing="0.08em" opacity={dimmed ? 0.3 : 1}
                style={{ fontVariant: 'small-caps', textTransform: 'uppercase' }}>
                {appliedMode ? 'governed' : displayName.split(' ')[0]}
              </text>
              {!appliedMode && (
                <text x={node.position.x} y={node.position.y + 6}
                  textAnchor="middle" fill={colors.stroke}
                  fontSize={11.5} fontWeight={600}
                  letterSpacing="0.08em" opacity={dimmed ? 0.3 : 1}
                  style={{ fontVariant: 'small-caps', textTransform: 'uppercase' }}>
                  {displayName.split(' ').slice(1).join(' ')}
                </text>
              )}
              {appliedMode && (
                <text x={node.position.x} y={node.position.y + 6}
                  textAnchor="middle" fill={colors.stroke}
                  fontSize={9} fontWeight={600}
                  letterSpacing="0.08em" opacity={dimmed ? 0.3 : 1}
                  style={{ fontVariant: 'small-caps', textTransform: 'uppercase' }}>
                  overlap
                </text>
              )}
              <text x={node.position.x} y={node.position.y + 24}
                textAnchor="middle" fill="#94a3b8" fontSize={8.5}
                opacity={dimmed ? 0.2 : 0.6}>
                {displaySub}
              </text>
            </g>
          );
        }

        if (node.type === 'perspective') {
          return (
            <g key={node.id} data-node-id={node.id}
              onClick={(e) => { e.stopPropagation(); onSelect({ type: 'node', id: node.id }); }}
              style={{ cursor: 'pointer' }}>
              <circle cx={node.position.x} cy={node.position.y} r={PZ_R}
                fill={colors.fill} stroke="none"
                filter={selected || highlighted ? 'url(#glow-perspective)' : undefined}
                opacity={dimmed ? 0.3 : 1} />
              <motion.circle
                cx={node.position.x} cy={node.position.y} r={PZ_R}
                fill="none" stroke={colors.stroke}
                strokeWidth={selected ? 2 : 1}
                strokeDasharray="4 4"
                initial={false}
                animate={{ strokeOpacity: dimmed ? 0.15 : selected ? 0.9 : 0.4 }}
                transition={{ duration: 0.3 }}
              />
              <text x={node.position.x} y={node.position.y - 6}
                textAnchor="middle" fill={colors.stroke}
                fontSize={9} fontWeight={500} letterSpacing="0.06em"
                opacity={dimmed ? 0.3 : 0.7}
                style={{ fontStyle: 'italic' }}>
                perspective
              </text>
              <text x={node.position.x} y={node.position.y + 10}
                textAnchor="middle" fill={colors.stroke}
                fontSize={9} fontWeight={500} letterSpacing="0.06em"
                opacity={dimmed ? 0.3 : 0.7}
                style={{ fontStyle: 'italic' }}>
                zone
              </text>
              {appliedMode && (
                <text x={node.position.x} y={node.position.y + 28}
                  textAnchor="middle" fill="#94a3b8" fontSize={7}
                  opacity={dimmed ? 0.2 : 0.5}>
                  {displaySub}
                </text>
              )}
            </g>
          );
        }

        // Regular rectangular nodes
        const x = node.position.x - NODE_W / 2;
        const y = node.position.y - NODE_H / 2;
        const filterId = node.layer === 'rigid' ? 'url(#glow-gold)' : 'url(#glow-cyan)';

        return (
          <g key={node.id} data-node-id={node.id}
            onClick={(e) => { e.stopPropagation(); onSelect({ type: 'node', id: node.id }); }}
            style={{ cursor: 'pointer' }}>
            {/* Background fill */}
            <rect x={x} y={y} width={NODE_W} height={NODE_H} rx={4}
              fill={colors.fill} stroke="none"
              filter={selected || highlighted ? filterId : undefined}
              opacity={dimmed ? 0.3 : 1} />
            {/* Border */}
            <motion.rect
              x={x} y={y} width={NODE_W} height={NODE_H} rx={4}
              fill="none" stroke={colors.stroke}
              strokeWidth={selected ? 2.5 : 1.2}
              initial={false}
              animate={{ strokeOpacity: dimmed ? 0.15 : selected ? 1 : 0.6 }}
              transition={{ duration: 0.3 }}
            />
            {/* Title */}
            <text x={node.position.x} y={node.position.y - 6}
              textAnchor="middle" fill={colors.stroke}
              fontSize={appliedMode ? 9 : 12} fontWeight={600}
              letterSpacing={appliedMode ? '0.04em' : '0.08em'}
              opacity={dimmed ? 0.3 : 1}
              style={{ fontVariant: 'small-caps', textTransform: 'uppercase' }}>
              {displayName}
            </text>
            {/* Subtitle */}
            <text x={node.position.x} y={node.position.y + 14}
              textAnchor="middle" fill="#94a3b8"
              fontSize={appliedMode ? 7.5 : 8.5}
              opacity={dimmed ? 0.2 : 0.5}>
              {displaySub}
            </text>
          </g>
        );
      })}

      {/* ── "make room" watermark ───────────────────── */}
      <text x={VB_W / 2} y={VB_H - 16} textAnchor="middle"
        fill="#1e293b" fontSize={12} fontWeight={300}
        letterSpacing="0.2em" style={{ fontStyle: 'italic' }}>
        make room
      </text>
    </svg>
  );
}

/* ── Small arrowhead at path midpoint ─────────────────────── */
function ArrowMarker({ path, color, dimmed }: { path: string; color: string; dimmed: boolean }) {
  // Parse endpoint from path to place arrow
  const parts = path.split(/[ML C,]/g).filter(Boolean).map(s => parseFloat(s.trim()));
  if (parts.length < 4) return null;
  const endX = parts[parts.length - 2];
  const endY = parts[parts.length - 1];
  const prevX = parts[parts.length - 4] ?? parts[0];
  const prevY = parts[parts.length - 3] ?? parts[1];

  const angle = Math.atan2(endY - prevY, endX - prevX) * (180 / Math.PI);

  return (
    <polygon
      points="-5,-3 0,0 -5,3"
      fill={color}
      opacity={dimmed ? 0.1 : 0.5}
      transform={`translate(${endX}, ${endY}) rotate(${angle})`}
    />
  );
}
