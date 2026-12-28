import type { SharedNote } from "@openbot/contracts/ipc";
import { sharedNoteFinder, sharedNoteTitle } from "@openbot/contracts/shared-note-links";

const SPACING = 90;
const MOST_ROUNDS = 240;
const FEWEST_ROUNDS = 30;
const PAIR_BUDGET = 24_000_000;
const PULL_TO_CENTER = 0.05;
const TURN = Math.PI * (3 - Math.sqrt(5));

export interface SharedNoteGraphNode {
  path: string;
  title: string;
  links: number;
  x: number;
  y: number;
}

export interface SharedNoteGraphEdge {
  from: SharedNoteGraphNode;
  to: SharedNoteGraphNode;
}

export interface SharedNoteGraph {
  nodes: SharedNoteGraphNode[];
  edges: SharedNoteGraphEdge[];
}

export interface GraphView {
  x: number;
  y: number;
  zoom: number;
}

export function sharedNoteGraph(notes: readonly SharedNote[]): SharedNoteGraph {
  const sorted = [...notes].sort((a, b) => (a.path < b.path ? -1 : 1));
  const find = sharedNoteFinder(notes);
  const nodes = sorted.map((note, index) => {
    const distance = SPACING * Math.sqrt(index + 0.5) * 0.7;
    return {
      path: note.path,
      title: sharedNoteTitle(note.path),
      links: 0,
      x: Math.cos(index * TURN) * distance,
      y: Math.sin(index * TURN) * distance,
    };
  });
  const byPath = new Map(nodes.map((node) => [node.path, node]));
  const edges = new Map<string, SharedNoteGraphEdge>();
  for (const note of sorted) {
    const from = byPath.get(note.path);
    for (const link of note.links) {
      const target = find(link);
      const to = target && byPath.get(target.path);
      if (!from || !to || from === to) continue;
      const key = [from.path, to.path].sort().join("\n");
      if (edges.has(key)) continue;
      edges.set(key, { from, to });
      from.links++;
      to.links++;
    }
  }
  const graph = { nodes, edges: [...edges.values()] };
  arrange(graph);
  return graph;
}

function arrange({ nodes, edges }: SharedNoteGraph): void {
  if (nodes.length < 2) return;
  const affordable = Math.floor(PAIR_BUDGET / nodes.length ** 2);
  const rounds = Math.max(FEWEST_ROUNDS, Math.min(MOST_ROUNDS, affordable));
  const moves = new Map(nodes.map((node) => [node, { x: 0, y: 0 }]));
  const move = (node: SharedNoteGraphNode, x: number, y: number) => {
    const total = moves.get(node);
    if (!total) return;
    total.x += x;
    total.y += y;
  };
  for (let round = 0; round < rounds; round++) {
    nodes.forEach((node, index) => {
      for (const other of nodes.slice(index + 1)) {
        const x = node.x - other.x;
        const y = node.y - other.y;
        const force = SPACING ** 2 / Math.max(x * x + y * y, 1);
        move(node, x * force, y * force);
        move(other, -x * force, -y * force);
      }
      move(node, -node.x * PULL_TO_CENTER, -node.y * PULL_TO_CENTER);
    });
    for (const { from, to } of edges) {
      const x = to.x - from.x;
      const y = to.y - from.y;
      const force = Math.hypot(x, y) / SPACING;
      move(from, x * force, y * force);
      move(to, -x * force, -y * force);
    }
    const reach = SPACING * (1 - round / rounds);
    for (const [node, total] of moves) {
      const length = Math.hypot(total.x, total.y);
      const step = length > 0 ? Math.min(length, reach) / length : 0;
      node.x += total.x * step;
      node.y += total.y * step;
      total.x = 0;
      total.y = 0;
    }
  }
}

export function fitGraph(graph: SharedNoteGraph, width: number, height: number, padding: number): GraphView {
  const xs = graph.nodes.map((node) => node.x);
  const ys = graph.nodes.map((node) => node.y);
  if (xs.length === 0 || width <= 0 || height <= 0) return { x: width / 2, y: height / 2, zoom: 1 };
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const zoom = Math.min(
    1.4,
    Math.max(1, width - padding * 2) / Math.max(1, right - left),
    Math.max(1, height - padding * 2) / Math.max(1, bottom - top),
  );
  return { x: width / 2 - ((left + right) / 2) * zoom, y: height / 2 - ((top + bottom) / 2) * zoom, zoom };
}

export function zoomGraph(view: GraphView, factor: number, x: number, y: number): GraphView {
  const zoom = Math.min(4, Math.max(0.05, view.zoom * factor));
  const scale = zoom / view.zoom;
  return { x: x - (x - view.x) * scale, y: y - (y - view.y) * scale, zoom };
}
