/**
 * Dijkstra's Algorithm Implementation
 * Finds the shortest path between two nodes in a graph
 */

import type { Graph } from './graphConstruction';

/**
 * Dijkstra's algorithm to find shortest path
 * @param graph - The graph to search
 * @param startNodeId - ID of the starting node
 * @param endNodeId - ID of the ending node
 * @returns Array of node IDs representing the shortest path, or null if no path exists
 */
export function dijkstra(graph: Graph, startNodeId: string, endNodeId: string): string[] | null {
  // Validate that start and end nodes exist
  if (!graph.nodes.has(startNodeId) || !graph.nodes.has(endNodeId)) {
    return null;
  }

  // If start equals end, return single-node path
  if (startNodeId === endNodeId) {
    return [startNodeId];
  }

  // Initialize distances and previous maps
  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const visited = new Set<string>();

  // Initialize all nodes
  for (const nodeId of graph.nodes.keys()) {
    distances.set(nodeId, Infinity);
    previous.set(nodeId, null);
  }

  // Set start node distance to 0
  distances.set(startNodeId, 0);

  // Main algorithm loop
  for (let i = 0; i < graph.nodes.size; i++) {
    // Find unvisited node with minimum distance
    let currentNodeId: string | null = null;
    let minDistance = Infinity;

    for (const [nodeId, distance] of distances.entries()) {
      if (!visited.has(nodeId) && distance < minDistance) {
        minDistance = distance;
        currentNodeId = nodeId;
      }
    }

    // No unvisited nodes with finite distance
    if (currentNodeId === null || minDistance === Infinity) {
      break;
    }

    // Mark as visited
    visited.add(currentNodeId);

    // Reached destination - can stop early
    if (currentNodeId === endNodeId) {
      break;
    }

    // Check all neighbors
    const neighbors = graph.adjacencyList.get(currentNodeId) || [];

    for (const edge of neighbors) {
      const neighborId = edge.to;

      // Skip if already visited
      if (visited.has(neighborId)) {
        continue;
      }

      // Calculate new distance
      const newDistance = minDistance + edge.weight;

      // Update if shorter path found
      const neighborDistance = distances.get(neighborId) || Infinity;
      if (newDistance < neighborDistance) {
        distances.set(neighborId, newDistance);
        previous.set(neighborId, currentNodeId);
      }
    }
  }

  // Check if end node is reachable
  const endDistance = distances.get(endNodeId) || Infinity;
  if (endDistance === Infinity) {
    return null; // No path exists
  }

  // Reconstruct path
  const path: string[] = [];
  let current: string | null = endNodeId;

  while (current !== null) {
    path.unshift(current);
    current = previous.get(current) || null;
  }

  return path;
}

/**
 * Find all shortest paths (in case of ties)
 * @param graph - The graph to search
 * @param startNodeId - ID of the starting node
 * @param endNodeId - ID of the ending node
 * @returns Array of all shortest paths
 */
export function dijkstraAllPaths(graph: Graph, startNodeId: string, endNodeId: string): string[][] {
  // Validate that start and end nodes exist
  if (!graph.nodes.has(startNodeId) || !graph.nodes.has(endNodeId)) {
    return [];
  }

  // If start equals end, return single-node path
  if (startNodeId === endNodeId) {
    return [[startNodeId]];
  }

  // Initialize distances and previous maps
  const distances = new Map<string, number>();
  const previousSets = new Map<string, Set<string>>();
  const visited = new Set<string>();

  // Initialize all nodes
  for (const nodeId of graph.nodes.keys()) {
    distances.set(nodeId, Infinity);
    previousSets.set(nodeId, new Set());
  }

  // Set start node distance to 0
  distances.set(startNodeId, 0);

  // Main algorithm loop
  for (let i = 0; i < graph.nodes.size; i++) {
    // Find unvisited node with minimum distance
    let currentNodeId: string | null = null;
    let minDistance = Infinity;

    for (const [nodeId, distance] of distances.entries()) {
      if (!visited.has(nodeId) && distance < minDistance) {
        minDistance = distance;
        currentNodeId = nodeId;
      }
    }

    // No unvisited nodes with finite distance
    if (currentNodeId === null || minDistance === Infinity) {
      break;
    }

    // Mark as visited
    visited.add(currentNodeId);

    // Check all neighbors
    const neighbors = graph.adjacencyList.get(currentNodeId) || [];

    for (const edge of neighbors) {
      const neighborId = edge.to;

      // Skip if already visited
      if (visited.has(neighborId)) {
        continue;
      }

      // Calculate new distance
      const newDistance = minDistance + edge.weight;

      // Update if shorter path found
      const neighborDistance = distances.get(neighborId) || Infinity;
      if (newDistance < neighborDistance) {
        distances.set(neighborId, newDistance);
        previousSets.get(neighborId)!.clear();
        previousSets.get(neighborId)!.add(currentNodeId);
      } else if (newDistance === neighborDistance) {
        // Add to previous set if equal distance (tie)
        previousSets.get(neighborId)!.add(currentNodeId);
      }
    }
  }

  // Reconstruct all paths
  function reconstructPaths(nodeId: string): string[][] {
    if (nodeId === startNodeId) {
      return [[startNodeId]];
    }

    const previousNodes = previousSets.get(nodeId) || new Set();
    if (previousNodes.size === 0) {
      return [];
    }

    const paths: string[][] = [];

    for (const prevNodeId of previousNodes) {
      const prevPaths = reconstructPaths(prevNodeId);
      for (const prevPath of prevPaths) {
        paths.push([...prevPath, nodeId]);
      }
    }

    return paths;
  }

  return reconstructPaths(endNodeId);
}

/**
 * Calculate total distance of a path
 */
export function calculatePathDistance(graph: Graph, path: string[]): number {
  let totalDistance = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const fromId = path[i];
    const toId = path[i + 1];

    const neighbors = graph.adjacencyList.get(fromId) || [];
    const edge = neighbors.find((e) => e.to === toId);

    if (edge) {
      totalDistance += edge.weight;
    }
  }

  return totalDistance;
}
