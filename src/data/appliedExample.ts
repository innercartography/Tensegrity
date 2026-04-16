import type { AppliedMapping } from '../lib/types';

export const buildingOpsExample: AppliedMapping[] = [
  {
    nodeId: 'domain-ontologies',
    appliedName: 'Lease · Maintenance · Finance',
    appliedSubtitle: 'sovereign domain models',
    appliedExample: 'Each domain owns its own conceptual world. The lease ontology knows what a "term" and "obligation" mean. The maintenance ontology knows "work orders" and "asset hierarchies." They do not share a schema — they share references through the invariant core.',
  },
  {
    nodeId: 'invariant-core',
    appliedName: 'Unit IDs · Tenant IDs · Contracts',
    appliedSubtitle: 'shared identity backbone',
    appliedExample: 'Every domain can reference Unit 4B, Tenant Jane Doe, or Contract #2847 without defining what those entities fundamentally are. The invariant core provides identity anchors — the minimum shared structure that lets sovereign domains point at the same things.',
  },
  {
    nodeId: 'kg-operational',
    appliedName: 'Issue Lookup · Graph Traversal',
    appliedSubtitle: 'executable knowledge surface',
    appliedExample: '"Show me all open issues for Unit 4B, their dependencies, and who is assigned." This query spans maintenance, occupancy, and vendor domains — KG Operational resolves it through graph traversal using invariant core anchors.',
  },
  {
    nodeId: 'living-layer',
    appliedName: 'Ticket History · Revisions',
    appliedSubtitle: 'temporal state and evolution',
    appliedExample: 'A maintenance ticket started as "dripping faucet," was reclassified to "pipe leak," escalated to "water damage mitigation," and resolved as "full replumb." The living layer preserves this evolution — how understanding changed over time.',
  },
  {
    nodeId: 'reality-bus',
    appliedName: 'Sensors · Dispatch · Alerts',
    appliedSubtitle: 'realtime coordination nervous system',
    appliedExample: 'A moisture sensor in Unit 4B triggers at 2AM. Within seconds: maintenance gets a work order, the resident gets a notification, the property manager gets an alert, the AI assistant updates its context, and insurance documentation begins. One event, six responses, zero manual coordination.',
  },
  {
    nodeId: 'agent-fork-ports',
    appliedName: 'AI · Vendors · Human Review',
    appliedSubtitle: 'action surfaces and experimentation',
    appliedExample: 'An AI agent proposes reorganizing the preventive maintenance schedule for the building. Instead of directly modifying the live schedule, it creates a fork — a branched version showing projected impact. A human operator reviews, adjusts, and merges. The vendor integration automatically routes approved work orders.',
  },
  {
    nodeId: 'governed-overlap',
    appliedName: 'Conflicting Signals',
    appliedSubtitle: 'semantic negotiation in action',
    appliedExample: 'Unit 4B has a water leak (maintenance), an active lease with liability terms (legal/lease), an insurance claim threshold (finance), and a resident complaint (occupancy). Governed overlap does not merge these into one view — it maps how they relate, where they conflict, and what each domain needs to know about the others. The maintenance team sees repair urgency. Finance sees cost exposure. Legal sees liability terms. Each view is real. None is complete.',
  },
  {
    nodeId: 'perspective-zone-left',
    appliedName: 'Manager View · Resident View · Vendor View',
    appliedSubtitle: 'role-conditioned projections',
    appliedExample: 'The building manager sees Unit 4B through: occupancy status, lease terms, maintenance history, cost exposure, and resident relationship. The resident sees: "my apartment has a leak, when will it be fixed, am I safe." The vendor sees: work order details, access instructions, required parts. Same unit, three truths.',
  },
  {
    nodeId: 'perspective-zone-right',
    appliedName: 'Dispatch View · Compliance View · Portfolio View',
    appliedSubtitle: 'operationally-scoped projections',
    appliedExample: 'The dispatch operator sees: priority queue, technician availability, parts inventory, route optimization. The compliance officer sees: response time SLA, documentation completeness, regulatory requirements. The portfolio manager sees: cost trends, asset depreciation, capital planning implications. Each is a valid operational lens.',
  },
];

export const appliedExampleMap = new Map(buildingOpsExample.map(m => [m.nodeId, m]));

export const appliedScenario = {
  title: 'Building Operations',
  subtitle: 'How tensegrity architecture handles a real-world multi-domain event',
  scenario: 'A moisture sensor triggers in Unit 4B at 2AM. This single event touches maintenance, lease/legal, finance, occupancy, and vendor coordination. Watch how the architecture handles it — not by collapsing everything into one view, but by managing the relationships between perspectives.',
};
