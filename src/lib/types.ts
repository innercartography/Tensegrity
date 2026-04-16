export type NodeType = 'rigid' | 'tension' | 'meta' | 'operational' | 'perspective' | 'transport';

export type LayerType = 'rigid' | 'tension' | 'meta';

export interface NodePosition {
  x: number;
  y: number;
}

export interface ArchNode {
  id: string;
  name: string;
  subtitle: string;
  type: NodeType;
  layer: LayerType;
  definition: string;
  role: string;
  inputs: string[];
  outputs: string[];
  whyItMatters: string;
  example: string;
  relatedNodes: string[];
  position: NodePosition;
  /** Applied example label override */
  appliedName?: string;
  appliedExample?: string;
}

export type EdgeRelation =
  | 'structural-support'
  | 'translation-path'
  | 'synchronization-path'
  | 'projection-path'
  | 'operational-query-path'
  | 'agent-access-path'
  | 'tension-relation'
  | 'overlap-relation';

export type EdgeStyle = 'rigid' | 'tension' | 'meta';

export interface ArchEdge {
  id: string;
  source: string;
  target: string;
  relation: EdgeRelation;
  style: EdgeStyle;
  label: string;
  description: string;
  whatFlows: string;
  whyItExists: string;
  failureMode: string;
  bidirectional?: boolean;
}

export type ViewMode = 'diagram' | 'spatial';

export interface Selection {
  type: 'node' | 'edge';
  id: string;
}

export interface AppliedMapping {
  nodeId: string;
  appliedName: string;
  appliedSubtitle: string;
  appliedExample: string;
}
