/**
 * Data layer for the Local Road Learning System
 * Contains curated datasets for roads and landmarks
 */

import type { Road, Landmark } from '../types';
import { loadAllData, type Logger } from '../utils/dataLoader';

// Mutable references to datasets (will be populated by loadData)
export let roads: Road[] = [];
export let landmarks: Landmark[] = [];

/**
 * Load and validate all data from JSON files
 * @param roadsUrl - URL to roads dataset JSON
 * @param landmarksUrl - URL to landmarks dataset JSON
 * @param logger - Optional logger instance
 * @returns Promise resolving to loading result
 */
export async function loadData(roadsUrl: string, landmarksUrl: string, logger?: Logger) {
  const result = await loadAllData(roadsUrl, landmarksUrl, logger);

  if (result.success) {
    roads = result.roads;
    landmarks = result.landmarks;
  }

  return result;
}

/**
 * Get current roads dataset
 */
export function getRoads(): Road[] {
  return roads;
}

/**
 * Get current landmarks dataset
 */
export function getLandmarks(): Landmark[] {
  return landmarks;
}

/**
 * Check if data is loaded
 */
export function isDataLoaded(): boolean {
  return roads.length > 0 && landmarks.length > 0;
}
