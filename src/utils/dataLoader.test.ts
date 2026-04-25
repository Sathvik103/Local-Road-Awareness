/**
 * Unit tests for data loader module
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadRoadsDataset, loadLandmarksDataset, loadAllData, formatValidationErrors, logValidationErrors, type Logger } from './dataLoader';

// Mock logger
const createMockLogger = (): Logger => ({
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn(),
});

// Valid test data
const validRoad = {
  id: 'road_001',
  name: 'Miyapur Main Road',
  type: 'major' as const,
  directional_flow: {
    from: 'Miyapur',
    to: 'Kukatpalli',
    type: 'bidirectional' as const,
  },
  connected_landmarks: [],
  connected_roads: [],
  learning_note: 'Primary arterial road',
  coordinates: {
    type: 'LineString' as const,
    coordinates: [
      [78.4, 17.4],
      [78.41, 17.41],
    ],
  },
};

const validLandmark = {
  id: 'landmark_001',
  name: 'Hitech City Metro Station',
  type: 'transit' as const,
  coordinates: {
    type: 'Point' as const,
    coordinates: [78.4, 17.4],
  },
  connected_roads: [],
  description: 'Major transit hub',
};

describe('Data Loader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('loadRoadsDataset', () => {
    it('should load and validate a valid roads dataset', async () => {
      const roads = Array.from({ length: 10 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));

      vi.stubGlobal('fetch', vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(roads),
        } as Response)
      ));

      const logger = createMockLogger();
      const result = await loadRoadsDataset('http://example.com/roads.json', logger);

      expect(result.data).toHaveLength(10);
      expect(result.errors).toHaveLength(0);
      expect(logger.info).toHaveBeenCalled();
    });

    it('should handle fetch errors', async () => {
      vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('Network error'))));

      const logger = createMockLogger();
      const result = await loadRoadsDataset('http://example.com/roads.json', logger);

      expect(result.data).toHaveLength(0);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(logger.error).toHaveBeenCalled();
    });

    it('should handle HTTP errors', async () => {
      vi.stubGlobal('fetch', vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 404,
        } as Response)
      ));

      const logger = createMockLogger();
      const result = await loadRoadsDataset('http://example.com/roads.json', logger);

      expect(result.data).toHaveLength(0);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should validate roads dataset constraints', async () => {
      const roads = Array.from({ length: 5 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));

      vi.stubGlobal('fetch', vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(roads),
        } as Response)
      ));

      const logger = createMockLogger();
      const result = await loadRoadsDataset('http://example.com/roads.json', logger);

      expect(result.data).toHaveLength(0);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should detect invalid road data', async () => {
      const roads = [
        {
          ...validRoad,
          type: 'invalid',
        },
      ];

      vi.stubGlobal('fetch', vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(roads),
        } as Response)
      ));

      const logger = createMockLogger();
      const result = await loadRoadsDataset('http://example.com/roads.json', logger);

      expect(result.data).toHaveLength(0);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('loadLandmarksDataset', () => {
    it('should load and validate a valid landmarks dataset', async () => {
      const landmarks = Array.from({ length: 8 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));

      vi.stubGlobal('fetch', vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(landmarks),
        } as Response)
      ));

      const logger = createMockLogger();
      const result = await loadLandmarksDataset('http://example.com/landmarks.json', logger);

      expect(result.data).toHaveLength(8);
      expect(result.errors).toHaveLength(0);
      expect(logger.info).toHaveBeenCalled();
    });

    it('should handle fetch errors', async () => {
      vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('Network error'))));

      const logger = createMockLogger();
      const result = await loadLandmarksDataset('http://example.com/landmarks.json', logger);

      expect(result.data).toHaveLength(0);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should validate landmarks dataset constraints', async () => {
      const landmarks = Array.from({ length: 5 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));

      vi.stubGlobal('fetch', vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(landmarks),
        } as Response)
      ));

      const logger = createMockLogger();
      const result = await loadLandmarksDataset('http://example.com/landmarks.json', logger);

      expect(result.data).toHaveLength(0);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('loadAllData', () => {
    it('should load and validate both datasets successfully', async () => {
      const roads = Array.from({ length: 10 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));
      const landmarks = Array.from({ length: 8 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));

      let callCount = 0;
      vi.stubGlobal('fetch', vi.fn(() => {
        callCount++;
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(callCount === 1 ? roads : landmarks),
        } as Response);
      }));

      const logger = createMockLogger();
      const result = await loadAllData('http://example.com/roads.json', 'http://example.com/landmarks.json', logger);

      expect(result.success).toBe(true);
      expect(result.roads).toHaveLength(10);
      expect(result.landmarks).toHaveLength(8);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail if roads dataset fails to load', async () => {
      const landmarks = Array.from({ length: 8 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));

      let callCount = 0;
      vi.stubGlobal('fetch', vi.fn(() => {
        callCount++;
        if (callCount === 1) {
          return Promise.reject(new Error('Network error'));
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(landmarks),
        } as Response);
      }));

      const logger = createMockLogger();
      const result = await loadAllData('http://example.com/roads.json', 'http://example.com/landmarks.json', logger);

      expect(result.success).toBe(false);
      expect(result.roads).toHaveLength(0);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should fail if landmarks dataset fails to load', async () => {
      const roads = Array.from({ length: 10 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));

      let callCount = 0;
      vi.stubGlobal('fetch', vi.fn(() => {
        callCount++;
        if (callCount === 2) {
          return Promise.reject(new Error('Network error'));
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(roads),
        } as Response);
      }));

      const logger = createMockLogger();
      const result = await loadAllData('http://example.com/roads.json', 'http://example.com/landmarks.json', logger);

      expect(result.success).toBe(false);
      expect(result.landmarks).toHaveLength(0);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should detect cross-reference errors', async () => {
      const roads = [
        {
          ...validRoad,
          id: 'road_001',
          connected_landmarks: ['landmark_999'],
        },
        ...Array.from({ length: 9 }, (_, i) => ({
          ...validRoad,
          id: `road_${i + 2}`,
        })),
      ];
      const landmarks = Array.from({ length: 8 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));

      let callCount = 0;
      vi.stubGlobal('fetch', vi.fn(() => {
        callCount++;
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(callCount === 1 ? roads : landmarks),
        } as Response);
      }));

      const logger = createMockLogger();
      const result = await loadAllData('http://example.com/roads.json', 'http://example.com/landmarks.json', logger);

      expect(result.success).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should succeed with valid datasets', async () => {
      const roads = Array.from({ length: 10 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));
      const landmarks = Array.from({ length: 8 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));

      let callCount = 0;
      vi.stubGlobal('fetch', vi.fn(() => {
        callCount++;
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(callCount === 1 ? roads : landmarks),
        } as Response);
      }));

      const logger = createMockLogger();
      const result = await loadAllData('http://example.com/roads.json', 'http://example.com/landmarks.json', logger);

      expect(result.success).toBe(true);
      expect(result.warnings.length).toBe(0);
    });
  });

  describe('formatValidationErrors', () => {
    it('should format validation errors correctly', () => {
      const errors = [
        {
          field: 'roads[0].name',
          message: 'Road name is required',
          path: ['roads', 0, 'name'],
        },
        {
          field: 'landmarks[1].type',
          message: 'Invalid landmark type',
          path: ['landmarks', 1, 'type'],
        },
      ];

      const formatted = formatValidationErrors(errors);
      expect(formatted).toContain('roads[0].name');
      expect(formatted).toContain('Road name is required');
      expect(formatted).toContain('landmarks[1].type');
    });

    it('should return "No errors" for empty array', () => {
      const formatted = formatValidationErrors([]);
      expect(formatted).toBe('No errors');
    });
  });

  describe('logValidationErrors', () => {
    it('should log validation errors', () => {
      const logger = createMockLogger();
      const errors = [
        {
          field: 'roads[0].name',
          message: 'Road name is required',
          path: ['roads', 0, 'name'],
        },
      ];

      logValidationErrors(errors, logger);
      expect(logger.error).toHaveBeenCalled();
    });

    it('should log info message for empty errors', () => {
      const logger = createMockLogger();
      logValidationErrors([], logger);
      expect(logger.info).toHaveBeenCalledWith('No validation errors');
    });
  });
});
