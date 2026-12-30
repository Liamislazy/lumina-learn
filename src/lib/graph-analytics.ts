import type { GraphNodeView, KnowledgeEdge } from "@/types/learning";
import { computeRetrievability } from "./fsrs";

export interface BridgePath {
  nodeIds: string[];
  edgeIds: string[];
}

export interface StructuralHolesReport {
  isolatedNodes: GraphNodeView[];
  unbridgedTopics: Array<{
    topicId: string;
    topicTitle: string;
    nodeCount: number;
    anchorNodeId: string;
  }>;
}

export interface MemoryHealthStats {
  dueCount: number;
  avgRetrievability: number;
  decayingNodeIds: Set<string>;
}

/**
 * Breadth-first shortest path between two neurons across undirected synapses.
 */
export function findShortestBridgePath(
  nodes: GraphNodeView[],
  edges: KnowledgeEdge[],
  startId: string,
  goalId: string
): BridgePath | null {
  if (startId === goalId) return { nodeIds: [startId], edgeIds: [] };

  const nodeSet = new Set(nodes.map((n) => n.id));
  if (!nodeSet.has(startId) || !nodeSet.has(goalId)) return null;

  const adj = new Map<string, Array<{ nextId: string; edgeId: string }>>();
  for (const e of edges) {
    if (!nodeSet.has(e.source_node_id) || !nodeSet.has(e.target_node_id)) continue;
    const a = adj.get(e.source_node_id) ?? [];
    a.push({ nextId: e.target_node_id, edgeId: e.id });
    adj.set(e.source_node_id, a);

    const b = adj.get(e.target_node_id) ?? [];
    b.push({ nextId: e.source_node_id, edgeId: e.id });
    adj.set(e.target_node_id, b);
  }

  const visited = new Set<string>([startId]);
  const parent = new Map<string, { prevId: string; edgeId: string }>();
  const queue: string[] = [startId];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const neighbors = adj.get(curr) ?? [];
    for (const { nextId, edgeId } of neighbors) {
      if (visited.has(nextId)) continue;
      visited.add(nextId);
      parent.set(nextId, { prevId: curr, edgeId });
      if (nextId === goalId) {
        const nodeIds: string[] = [goalId];
        const edgeIds: string[] = [];
        let cursor = goalId;
        while (cursor !== startId) {
          const step = parent.get(cursor)!;
          edgeIds.push(step.edgeId);
          nodeIds.push(step.prevId);
          cursor = step.prevId;
        }
        nodeIds.reverse();
        edgeIds.reverse();
        return { nodeIds, edgeIds };
      }
      queue.push(nextId);
    }
  }

  return null;
}

/**
 * Finds the shortest stepping-stone chain from any mastered neuron (>= 85%) to targetId.
 */
export function findClosestMasteredPath(
  nodes: GraphNodeView[],
  edges: KnowledgeEdge[],
  targetId: string
): BridgePath | null {
  const mastered = nodes.filter(
    (n) => n.id !== targetId && n.mastery >= 0.85
  );
  if (mastered.length === 0) return null;

  let best: BridgePath | null = null;
  for (const anchor of mastered) {
    const path = findShortestBridgePath(nodes, edges, anchor.id, targetId);
    if (!path) continue;
    if (!best || path.nodeIds.length < best.nodeIds.length) {
      best = path;
    }
  }
  return best;
}

/**
 * Detects isolated neurons and topic islands with zero cross-topic synapses.
 */
export function findStructuralHoles(
  nodes: GraphNodeView[],
  edges: KnowledgeEdge[]
): StructuralHolesReport {
  const degree = new Map<string, number>();
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const bridgedTopics = new Set<string>();

  for (const e of edges) {
    degree.set(e.source_node_id, (degree.get(e.source_node_id) ?? 0) + 1);
    degree.set(e.target_node_id, (degree.get(e.target_node_id) ?? 0) + 1);
    const a = nodeMap.get(e.source_node_id);
    const b = nodeMap.get(e.target_node_id);
    if (a && b && a.topic_id && b.topic_id && a.topic_id !== b.topic_id) {
      bridgedTopics.add(a.topic_id);
      bridgedTopics.add(b.topic_id);
    }
  }

  const isolatedNodes = nodes
    .filter((n) => (degree.get(n.id) ?? 0) === 0)
    .slice(0, 6);

  const topicGroups = new Map<
    string,
    { title: string; count: number; anchorNodeId: string }
  >();
  for (const n of nodes) {
    if (!n.topic_id || !n.topic_title) continue;
    const g = topicGroups.get(n.topic_id);
    if (g) {
      g.count++;
    } else {
      topicGroups.set(n.topic_id, {
        title: n.topic_title,
        count: 1,
        anchorNodeId: n.id,
      });
    }
  }

  const unbridgedTopics: StructuralHolesReport["unbridgedTopics"] = [];
  if (topicGroups.size >= 2) {
    for (const [topicId, info] of topicGroups.entries()) {
      if (!bridgedTopics.has(topicId)) {
        unbridgedTopics.push({
          topicId,
          topicTitle: info.title,
          nodeCount: info.count,
          anchorNodeId: info.anchorNodeId,
        });
      }
    }
  }

  return { isolatedNodes, unbridgedTopics };
}

export function getMemoryHealthStats(
  nodes: GraphNodeView[],
  nowMs = Date.now()
): MemoryHealthStats {
  if (nodes.length === 0) {
    return { dueCount: 0, avgRetrievability: 0, decayingNodeIds: new Set() };
  }

  let totalR = 0;
  let dueCount = 0;
  const decayingNodeIds = new Set<string>();

  for (const n of nodes) {
    const r = computeRetrievability(n.stability_days, n.last_reviewed_at, nowMs);
    totalR += r;
    const due = new Date(n.next_review_at).getTime() <= nowMs;
    if (due || r < 0.55) {
      dueCount++;
      decayingNodeIds.add(n.id);
    }
  }

  return {
    dueCount,
    avgRetrievability: totalR / nodes.length,
    decayingNodeIds,
  };
}
