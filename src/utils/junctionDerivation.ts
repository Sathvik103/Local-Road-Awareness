/**
 * Junction Derivation Logic
 * Derives junctions from road intersections and connectivity
 */

import type { Road, Landmark, Junction } from '../types';

/**
 * Calculate distance between two coordinates
 * Using simple Euclidean distance (acceptable for small geographic areas)
 */
function calculateDistance(coord1: [number, number], coord2: [number, number]): number {
  const [lng1, lat1] = coord1;
  const [lng2, lat2] = coord2;
  const dLng = lng2 - lng1;
  const dLat = lat2 - lat1;
  return Math.sqrt(dLng * dLng + dLat * dLat);
}

/**
 * Find intersection point between two line segments
 * Returns the intersection point if found, null otherwise
 */
function findLineIntersection(
  line1Start: [number, number],
  line1End: [number, number],
  line2Start: [number, number],
  line2End: [number, number]
): [number, number] | null {
  const [x1, y1] = line1Start;
  const [x2, y2] = line1End;
  const [x3, y3] = line2Start;
  const [x4, y4] = line2End;

  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);

  // Lines are parallel
  if (Math.abs(denom) < 1e-10) {
    return null;
  }

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

  // Intersection is within both line segments
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    const x = x1 + t * (x2 - x1);
    const y = y1 + t * (y2 - y1);
    return [x, y];
  }

  return null;
}

/**
 * Find all intersection points between two roads
 */
function findRoadIntersections(road1: Road, road2: Road): [number, number][] {
  const intersections: [number, number][] = [];
  const coords1 = road1.coordinates.coordinates;
  const coords2 = road2.coordinates.coordinates;

  // Check each segment of road1 against each segment of road2
  for (let i = 0; i < coords1.length - 1; i++) {
    for (let j = 0; j < coords2.length - 1; j++) {
      const intersection = findLineIntersection(
        coords1[i],
        coords1[i + 1],
        coords2[j],
        coords2[j + 1]
      );

      if (intersection) {
        // Check if this intersection is not already in the list (avoid duplicates)
        const isDuplicate = intersections.some(
          (existing) =>
            calculateDistance(existing, intersection) < 0.0001 // Very small tolerance
        );

        if (!isDuplicate) {
          intersections.push(intersection);
        }
      }
    }
  }

  return intersections;
}

/**
 * Check if a point is close to the start or end of a road
 */
function isPointNearRoadEnd(point: [number, number], road: Road, tolerance: number = 0.0005): boolean {
  const coords = road.coordinates.coordinates;
  const startDist = calculateDistance(point, coords[0]);
  const endDist = calculateDistance(point, coords[coords.length - 1]);
  return startDist < tolerance || endDist < tolerance;
}

/**
 * Derive junctions from road connectivity
 * Creates junction objects at intersection points and connection points
 */
export function deriveJunctions(roads: Road[]): Junction[] {
  const junctions: Junction[] = [];
  const junctionCoords = new Map<string, Set<string>>();

  // Find intersection points between roads
  for (let i = 0; i < roads.length; i++) {
    for (let j = i + 1; j < roads.length; j++) {
      const intersections = findRoadIntersections(roads[i], roads[j]);

      for (const intersection of intersections) {
        const key = `${intersection[0].toFixed(6)},${intersection[1].toFixed(6)}`;

        if (!junctionCoords.has(key)) {
          junctionCoords.set(key, new Set());
        }

        junctionCoords.get(key)!.add(roads[i].id);
        junctionCoords.get(key)!.add(roads[j].id);
      }
    }
  }

  // Find connection points where roads connect via connected_roads
  for (const road of roads) {
    for (const connectedRoadId of road.connected_roads) {
      const connectedRoad = roads.find((r) => r.id === connectedRoadId);
      if (!connectedRoad) continue;

      // Check if roads share endpoints
      const road1Coords = road.coordinates.coordinates;
      const road2Coords = connectedRoad.coordinates.coordinates;

      const endpoints = [
        road1Coords[0],
        road1Coords[road1Coords.length - 1],
        road2Coords[0],
        road2Coords[road2Coords.length - 1],
      ];

      for (const endpoint of endpoints) {
        // Check if this endpoint is near both roads
        if (
          isPointNearRoadEnd(endpoint, road) &&
          isPointNearRoadEnd(endpoint, connectedRoad)
        ) {
          const key = `${endpoint[0].toFixed(6)},${endpoint[1].toFixed(6)}`;

          if (!junctionCoords.has(key)) {
            junctionCoords.set(key, new Set());
          }

          junctionCoords.get(key)!.add(road.id);
          junctionCoords.get(key)!.add(connectedRoadId);
        }
      }
    }
  }

  // Create junction objects
  let junctionId = 1;
  for (const [coordKey, roadIds] of junctionCoords.entries()) {
    if (roadIds.size >= 2) {
      // Only create junctions where at least 2 roads meet
      const [lng, lat] = coordKey.split(',').map(Number);

      const junction: Junction = {
        id: `junction_${junctionId.toString().padStart(3, '0')}`,
        coordinates: {
          type: 'Point',
          coordinates: [lng, lat],
        },
        connected_roads: Array.from(roadIds),
      };

      junctions.push(junction);
      junctionId++;
    }
  }

  return junctions;
}

/**
 * Get all nodes (junctions and landmarks) for graph construction
 */
export function getAllNodes(junctions: Junction[], landmarks: Landmark[]): Array<Junction | Landmark> {
  return [...junctions, ...landmarks];
}

/**
 * Find the closest node to a given coordinate
 */
export function findClosestNode(
  coordinate: [number, number],
  nodes: Array<Junction | Landmark>
): (Junction | Landmark) | null {
  if (nodes.length === 0) return null;

  let closest = nodes[0];
  let minDistance = calculateDistance(coordinate, closest.coordinates.coordinates);

  for (let i = 1; i < nodes.length; i++) {
    const distance = calculateDistance(coordinate, nodes[i].coordinates.coordinates);
    if (distance < minDistance) {
      minDistance = distance;
      closest = nodes[i];
    }
  }

  return closest;
}
