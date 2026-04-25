/**
 * Unit tests for Dijkstra's algorithm
 */

import { describe, it, expect } from 'vitest';
import { dijkstra, dijkstraAllPaths, calculatePathDistance } from './dijkstra';
import type { Graph, GraphNode, GraphEdge } from './graphConstruction';

/**
 * Create a simple test graph
 */
function createTestGraph(): Graph {
  const nodes = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];
  const adjacencyList = new Map<string, GraphEdge[]>();

  // Create nodes
  const nodeIds = ['A', 'B', 'C', 'D', 'E'];
  for (const id of nodeIds) {
    nodes.set(id, {
      id,
      type: 'junction',
      coordinates: [0, 0],
      data: {
        id,
        coordinates: { type: 'Point', coordinates: [0, 0] },
        connected_roads: [],
      },
    });
    adjacencyList.set(id, []);
  }

  // Create edges (bidirectional)
  const edgeData: Array<[string, string, number]> = [
    ['A', 'B', 1],
    ['A', 'C', 4],
    ['B', 'C', 2],
    ['B', 'D', 5],
    ['C', 'D', 1],
    ['D', 'E', 3],
  ];

  for (const [from, to, weight] of edgeData) {
    const edge1: GraphEdge = {
      from: from as string,
      to: to as string,
      roadId: `road_${from}_${to}`,
      weight: weight as number,
      directional: false,
    };

    const edge2: GraphEdge = {
      from: to as string,
      to: from as string,
      roadId: `road_${from}_${to}`,
      weight: weight as number,
      directional: false,
    };

    edges.push(edge1, edge2);
    adjacencyList.get(from)!.push(edge1);
    adjacencyList.get(to)!.push(edge2);
  }

  return { nodes, edges, adjacencyList };
}

describe('Dijkstra Algorithm', () => {
  it('should return single node path when start equals end', () => {
    const graph = createTestGraph();
    const path = dijkstra(graph, 'A', 'A');

    expect(path).toEqual(['A']);
  });

  it('should return null for non-existent nodes', () => {
    const graph = createTestGraph();
    const path = dijkstra(graph, 'A', 'Z');

    expect(path).toBeNull();
  });

  it('should find shortest path between two nodes', () => {
    const graph = createTestGraph();
    const path = dijkstra(graph, 'A', 'E');

    expect(path).not.toBeNull();
    expect(path).toEqual(['A', 'B', 'C', 'D', 'E']);
  });

  it('should find shortest path with multiple options', () => {
    const graph = createTestGraph();
    const path = dijkstra(graph, 'A', 'D');

    expect(path).not.toBeNull();
    // Shortest path should be A -> B -> C -> D (weight 1+2+1=4)
    // Not A -> C -> D (weight 4+1=5)
    expect(path).toEqual(['A', 'B', 'C', 'D']);
  });

  it('should calculate path distance correctly', () => {
    const graph = createTestGraph();
    const path = ['A', 'B', 'C', 'D', 'E'];

    const distance = calculatePathDistance(graph, path);
    // A->B (1) + B->C (2) + C->D (1) + D->E (3) = 7
    expect(distance).toBe(7);
  });

  it('should return null when no path exists', () => {
    const graph = createTestGraph();
    // Remove all edges to and from E
    graph.adjacencyList.set('E', []);
    // Also remove edges pointing to E from other nodes
    for (const edges of graph.adjacencyList.values()) {
      const filtered = edges.filter((e) => e.to !== 'E');
      edges.length = 0;
      edges.push(...filtered);
    }

    const path = dijkstra(graph, 'A', 'E');
    expect(path).toBeNull();
  });

  it('should handle one-way roads', () => {
    const nodes = new Map<string, GraphNode>();
    const edges: GraphEdge[] = [];
    const adjacencyList = new Map<string, GraphEdge[]>();

    // Create nodes
    for (const id of ['A', 'B', 'C']) {
      nodes.set(id, {
        id,
        type: 'junction',
        coordinates: [0, 0],
        data: {
          id,
          coordinates: { type: 'Point', coordinates: [0, 0] },
          connected_roads: [],
        },
      });
      adjacencyList.set(id, []);
    }

    // Create one-way edges: A -> B -> C
    const edge1: GraphEdge = {
      from: 'A',
      to: 'B',
      roadId: 'road_A_B',
      weight: 1,
      directional: true,
      oneWayFrom: 'Area1',
      oneWayTo: 'Area2',
    };

    const edge2: GraphEdge = {
      from: 'B',
      to: 'C',
      roadId: 'road_B_C',
      weight: 1,
      directional: true,
      oneWayFrom: 'Area2',
      oneWayTo: 'Area3',
    };

    edges.push(edge1, edge2);
    adjacencyList.get('A')!.push(edge1);
    adjacencyList.get('B')!.push(edge2);

    const graph = { nodes, edges, adjacencyList };

    // Should find path A -> B -> C
    const path = dijkstra(graph, 'A', 'C');
    expect(path).toEqual(['A', 'B', 'C']);

    // Should not find path C -> A (one-way)
    const reversePath = dijkstra(graph, 'C', 'A');
    expect(reversePath).toBeNull();
  });

  it('should find all shortest paths when there are ties', () => {
    const nodes = new Map<string, GraphNode>();
    const edges: GraphEdge[] = [];
    const adjacencyList = new Map<string, GraphEdge[]>();

    // Create nodes
    for (const id of ['A', 'B', 'C', 'D']) {
      nodes.set(id, {
        id,
        type: 'junction',
        coordinates: [0, 0],
        data: {
          id,
          coordinates: { type: 'Point', coordinates: [0, 0] },
          connected_roads: [],
        },
      });
      adjacencyList.set(id, []);
    }

    // Create edges with two equal-length paths from A to D
    // Path 1: A -> B -> D (weight 2)
    // Path 2: A -> C -> D (weight 2)
    const edgeData: Array<[string, string, number]> = [
      ['A', 'B', 1],
      ['B', 'D', 1],
      ['A', 'C', 1],
      ['C', 'D', 1],
    ];

    for (const [from, to, weight] of edgeData) {
      const edge1: GraphEdge = {
        from: from as string,
        to: to as string,
        roadId: `road_${from}_${to}`,
        weight: weight as number,
        directional: false,
      };

      const edge2: GraphEdge = {
        from: to as string,
        to: from as string,
        roadId: `road_${from}_${to}`,
        weight: weight as number,
        directional: false,
      };

      edges.push(edge1, edge2);
      adjacencyList.get(from)!.push(edge1);
      adjacencyList.get(to)!.push(edge2);
    }

    const graph = { nodes, edges, adjacencyList };

    // Find all shortest paths
    const allPaths = dijkstraAllPaths(graph, 'A', 'D');

    expect(allPaths.length).toBe(2);
    expect(allPaths).toContainEqual(['A', 'B', 'D']);
    expect(allPaths).toContainEqual(['A', 'C', 'D']);
  });
});
