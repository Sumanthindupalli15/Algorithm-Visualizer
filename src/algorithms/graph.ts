export interface GraphNode {
  id: number;
  x: number;
  y: number;
}

export interface GraphEdge {
  source: number;
  target: number;
  weight: number;
}

export type NodeState = 'default' | 'visiting' | 'visited' | 'current' | 'path';

export interface GraphAnimationFrame {
  nodeStates: Record<number, NodeState>;
  edgeStates: Record<string, 'default' | 'active' | 'path'>;
  description: string;
  visitOrder: number[];
}

function edgeKey(a: number, b: number): string {
  return `${Math.min(a, b)}-${Math.max(a, b)}`;
}

export function bfs(nodes: GraphNode[], edges: GraphEdge[], startId: number): GraphAnimationFrame[] {
  const frames: GraphAnimationFrame[] = [];
  const adj: Record<number, number[]> = {};

  nodes.forEach((n) => (adj[n.id] = []));
  edges.forEach((e) => {
    adj[e.source].push(e.target);
    adj[e.target].push(e.source);
  });

  const nodeStates: Record<number, NodeState> = {};
  const edgeStates: Record<string, 'default' | 'active' | 'path'> = {};
  nodes.forEach((n) => (nodeStates[n.id] = 'default'));
  edges.forEach((e) => (edgeStates[edgeKey(e.source, e.target)] = 'default'));

  const visited = new Set<number>();
  const queue: number[] = [startId];
  visited.add(startId);
  const visitOrder: number[] = [];

  nodeStates[startId] = 'current';
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    description: `Starting BFS from node ${startId}`,
    visitOrder: [...visitOrder],
  });

  while (queue.length > 0) {
    const current = queue.shift()!;
    nodeStates[current] = 'current';
    visitOrder.push(current);

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      description: `Visiting node ${current}`,
      visitOrder: [...visitOrder],
    });

    for (const neighbor of adj[current]) {
      const ek = edgeKey(current, neighbor);
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
        nodeStates[neighbor] = 'visiting';
        edgeStates[ek] = 'active';

        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          description: `Discovered node ${neighbor} from ${current}`,
          visitOrder: [...visitOrder],
        });
      }
    }

    nodeStates[current] = 'visited';
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    description: `BFS complete! Visited ${visitOrder.length} nodes`,
    visitOrder: [...visitOrder],
  });

  return frames;
}

export function dfs(nodes: GraphNode[], edges: GraphEdge[], startId: number): GraphAnimationFrame[] {
  const frames: GraphAnimationFrame[] = [];
  const adj: Record<number, number[]> = {};

  nodes.forEach((n) => (adj[n.id] = []));
  edges.forEach((e) => {
    adj[e.source].push(e.target);
    adj[e.target].push(e.source);
  });

  const nodeStates: Record<number, NodeState> = {};
  const edgeStates: Record<string, 'default' | 'active' | 'path'> = {};
  nodes.forEach((n) => (nodeStates[n.id] = 'default'));
  edges.forEach((e) => (edgeStates[edgeKey(e.source, e.target)] = 'default'));

  const visited = new Set<number>();
  const visitOrder: number[] = [];

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    description: `Starting DFS from node ${startId}`,
    visitOrder: [...visitOrder],
  });

  function visit(nodeId: number, parent: number | null) {
    visited.add(nodeId);
    visitOrder.push(nodeId);
    nodeStates[nodeId] = 'current';

    if (parent !== null) {
      edgeStates[edgeKey(parent, nodeId)] = 'active';
    }

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      description: `Visiting node ${nodeId}`,
      visitOrder: [...visitOrder],
    });

    for (const neighbor of adj[nodeId]) {
      if (!visited.has(neighbor)) {
        nodeStates[neighbor] = 'visiting';
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          description: `Exploring neighbor ${neighbor} from ${nodeId}`,
          visitOrder: [...visitOrder],
        });
        visit(neighbor, nodeId);
      }
    }

    nodeStates[nodeId] = 'visited';
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      description: `Backtracking from node ${nodeId}`,
      visitOrder: [...visitOrder],
    });
  }

  visit(startId, null);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    description: `DFS complete! Visited ${visitOrder.length} nodes`,
    visitOrder: [...visitOrder],
  });

  return frames;
}

export function dijkstra(nodes: GraphNode[], edges: GraphEdge[], startId: number): GraphAnimationFrame[] {
  const frames: GraphAnimationFrame[] = [];
  const adj: Record<number, { neighbor: number; weight: number }[]> = {};

  nodes.forEach((n) => (adj[n.id] = []));
  edges.forEach((e) => {
    adj[e.source].push({ neighbor: e.target, weight: e.weight });
    adj[e.target].push({ neighbor: e.source, weight: e.weight });
  });

  const nodeStates: Record<number, NodeState> = {};
  const edgeStates: Record<string, 'default' | 'active' | 'path'> = {};
  nodes.forEach((n) => (nodeStates[n.id] = 'default'));
  edges.forEach((e) => (edgeStates[edgeKey(e.source, e.target)] = 'default'));

  const dist: Record<number, number> = {};
  const visited = new Set<number>();
  const visitOrder: number[] = [];

  nodes.forEach((n) => (dist[n.id] = Infinity));
  dist[startId] = 0;

  nodeStates[startId] = 'current';
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    description: `Starting Dijkstra from node ${startId}, distance = 0`,
    visitOrder: [...visitOrder],
  });

  while (visited.size < nodes.length) {
    let minDist = Infinity;
    let minNode = -1;

    for (const n of nodes) {
      if (!visited.has(n.id) && dist[n.id] < minDist) {
        minDist = dist[n.id];
        minNode = n.id;
      }
    }

    if (minNode === -1) break;

    visited.add(minNode);
    visitOrder.push(minNode);
    nodeStates[minNode] = 'current';

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      description: `Processing node ${minNode} (distance = ${dist[minNode]})`,
      visitOrder: [...visitOrder],
    });

    for (const { neighbor, weight } of adj[minNode]) {
      if (!visited.has(neighbor)) {
        const newDist = dist[minNode] + weight;
        const ek = edgeKey(minNode, neighbor);

        if (newDist < dist[neighbor]) {
          dist[neighbor] = newDist;
          nodeStates[neighbor] = 'visiting';
          edgeStates[ek] = 'active';

          frames.push({
            nodeStates: { ...nodeStates },
            edgeStates: { ...edgeStates },
            description: `Updated distance to node ${neighbor}: ${newDist}`,
            visitOrder: [...visitOrder],
          });
        }
      }
    }

    nodeStates[minNode] = 'visited';
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    description: `Dijkstra complete! Shortest distances found`,
    visitOrder: [...visitOrder],
  });

  return frames;
}

export const graphAlgorithmInfo: Record<string, { name: string; time: string; description: string }> = {
  bfs: {
    name: "Breadth-First Search",
    time: "O(V + E)",
    description: "Explores all neighbors at the current depth before moving to the next level. Uses a queue data structure.",
  },
  dfs: {
    name: "Depth-First Search",
    time: "O(V + E)",
    description: "Explores as far as possible along each branch before backtracking. Uses a stack (recursion).",
  },
  dijkstra: {
    name: "Dijkstra's Algorithm",
    time: "O(V² + E)",
    description: "Finds shortest paths from a source node to all other nodes in a weighted graph with non-negative weights.",
  },
};

export function generateRandomGraph(nodeCount: number, width: number, height: number): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const padding = 60;

  // Grid-based placement with jitter so nodes always spread across the full canvas
  const cols = Math.ceil(Math.sqrt(nodeCount * (width / Math.max(height, 1))));
  const rows = Math.ceil(nodeCount / cols);
  const cellW = (width - 2 * padding) / cols;
  const cellH = (height - 2 * padding) / rows;
  const jitterX = cellW * 0.3;
  const jitterY = cellH * 0.3;

  for (let i = 0; i < nodeCount; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = padding + cellW * col + cellW / 2;
    const cy = padding + cellH * row + cellH / 2;
    const x = Math.max(padding, Math.min(width - padding, cx + (Math.random() - 0.5) * 2 * jitterX));
    const y = Math.max(padding, Math.min(height - padding, cy + (Math.random() - 0.5) * 2 * jitterY));
    nodes.push({ id: i, x, y });
  }

  // Create a spanning tree first to ensure connectivity
  for (let i = 1; i < nodeCount; i++) {
    const target = Math.floor(Math.random() * i);
    const weight = Math.floor(Math.random() * 9) + 1;
    edges.push({ source: i, target, weight });
  }

  // Add extra edges
  const extraEdges = Math.floor(nodeCount * 0.5);
  for (let i = 0; i < extraEdges; i++) {
    const a = Math.floor(Math.random() * nodeCount);
    const b = Math.floor(Math.random() * nodeCount);
    if (a !== b && !edges.some((e) => (e.source === a && e.target === b) || (e.source === b && e.target === a))) {
      const weight = Math.floor(Math.random() * 9) + 1;
      edges.push({ source: a, target: b, weight });
    }
  }

  return { nodes, edges };
}
