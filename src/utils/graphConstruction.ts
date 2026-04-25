/**
 * Graph Construction for Routing
 * Builds a graph data structure from roads, landmarks, and junctions
 */

import type { Road, Landmark, Junction } from '../types';

/**
 * Graph node - can be a junction or landmark
 */
export interface GraphNode {
  id: string;
  type: 'junction' | 'landmark';
  coordinates: [number, number];
  data: Junction | Landmark;
}

/**
 * Graph edge - represents a road connection
 */
export interface GraphEdge {
  from: string;
  to: string;
  roadId: string;
  weight: number; // Distance in degrees (approximate)
  directional: boolean;
  oneWayFrom?: string; // For one-way roads, the "from" area
  oneWayTo?: string; // For one-way roads, the "to" area
}

/**
 * Graph structure
 */
export interface Graph {
  nodes: Map<string, GraphNode>;
  edges: GraphEdge[];
  adjacencyList: Map<string, GraphEdge[]>;
}

/**
 * Calculate distance between two coordinates (in degrees)
 */
function calculateDistance(coord1: [number, number], coord2: [number, number]): number {
  const [lng1, lat1] = coord1;
  const [lng2, lat2] = coord2;
  const dLng = lng2 - lng1;
  const dLat = lat2 - lat1;
  return Math.sqrt(dLng * dLng + dLat * dLat);
}

/**
 * Calculate the length of a road (LineString)
 */
function calculateRoadLength(coordinates: [number, number][]): number {
  let length = 0;
  for (let i = 0; i < coordinates.length - 1; i++) {
    length += calculateDistance(coordinates[i], coordinates[i + 1]);
  }
  return length;
}

/**
 * Find the closest node to a given coordinate
 */
function findClosestNode(
  coordinate: [number, number],
  nodes: Map<string, GraphNode>,
  maxDistance: number = 0.01
): GraphNode | null {
  let closest: GraphNode | null = null;
  let minDistance = maxDistance;

  for (const node of nodes.values()) {
    const distance = calculateDistance(coordinate, node.coordinates);
    if (distance < minDistance) {
      minDistance = distance;
      closest = node;
    }
  }

  return closest;
}

/**
 * Build a graph from roads, landmarks, and junctions
 */
export function buildGraph(roads: Road[], landmarks: Landmark[], junctions: Junction[]): Graph {
  const nodes = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];
  const adjacencyList = new Map<string, GraphEdge[]>();

  // Add junction nodes
  for (const junction of junctions) {
    nodes.set(junction.id, {
      id: junction.id,
      type: 'junction',
      coordinates: junction.coordinates.coordinates,
      data: junction,
    });
    adjacencyList.set(junction.id, []);
  }

  // Add landmark nodes
  for (const landmark of landmarks) {
    nodes.set(landmark.id, {
      id: landmark.id,
      type: 'landmark',
      coordinates: landmark.coordinates.coordinates,
      data: landmark,
    });
    adjacencyList.set(landmark.id, []);
  }

  // Create edges from roads
  for (const road of roads) {
    const roadLength = calculateRoadLength(road.coordinates.coordinates);
    const roadStart = road.coordinates.coordinates[0];
    const roadEnd = road.coordinates.coordinates[road.coordinates.coordinates.length - 1];

    // Find start and end nodes
    const startNode = findClosestNode(roadStart, nodes);
    const endNode = findClosestNode(roadEnd, nodes);

    if (!startNode || !endNode) {
      console.warn(`Could not find nodes for road ${road.id}`);
      continue;
    }

    // Determine directionality
    const isOneWay = road.directional_flow.type === 'one-way';

    if (isOneWay) {
      // One-way road: create edge from start to end only
      const edge: GraphEdge = {
        from: startNode.id,
        to: endNode.id,
        roadId: road.id,
        weight: roadLength,
        directional: true,
        oneWayFrom: road.directional_flow.from,
        oneWayTo: road.directional_flow.to,
      };

      edges.push(edge);
      adjacencyList.get(startNode.id)!.push(edge);
    } else {
      // Bidirectional road: create edges in both directions
      const edgeForward: GraphEdge = {
        from: startNode.id,
        to: endNode.id,
        roadId: road.id,
        weight: roadLength,
        directional: false,
      };

      const edgeBackward: GraphEdge = {
        from: endNode.id,
        to: startNode.id,
        roadId: road.id,
        weight: roadLength,
        directional: false,
      };

      edges.push(edgeForward, edgeBackward);
      adjacencyList.get(startNode.id)!.push(edgeForward);
      adjacencyList.get(endNode.id)!.push(edgeBackward);
    }
  }

  return {
    nodes,
    edges,
    adjacencyList,
  };
}

/**
 * Get neighbors of a node
 */
export function getNeighbors(graph: Graph, nodeId: string): GraphEdge[] {
  return graph.adjacencyList.get(nodeId) || [];
}

/**
 * Get a node by ID
 */
export function getNode(graph: Graph, nodeId: string): GraphNode | undefined {
  return graph.nodes.get(nodeId);
}

/**
 * Check if a path is valid (respects directional constraints)
 */
export function isValidPath(graph: Graph, path: string[]): boolean {
  for (let i = 0; i < path.length - 1; i++) {
    const fromId = path[i];
    const toId = path[i + 1];

    const neighbors = getNeighbors(graph, fromId);
    const hasEdge = neighbors.some((edge) => edge.to === toId);

    if (!hasEdge) {
      return false;
    }
  }

  return true;
}

/**
 * Get the road for an edge
 */
export function getRoadForEdge(roads: Road[], edge: GraphEdge): Road | undefined {
  return roads.find((r) => r.id === edge.roadId);
}
