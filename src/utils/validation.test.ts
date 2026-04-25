/**
 * Unit tests for validation schemas and functions
 */

import { describe, it, expect } from 'vitest';
import {
  GeoJSONPointSchema,
  GeoJSONLineStringSchema,
  DirectionalFlowSchema,
  RoadSchemaBase,
  LandmarkSchemaBase,
  RoadsDatasetSchema,
  LandmarksDatasetSchema,
  validateRoadsDataset,
  validateLandmarksDataset,
  validateCrossReferences,
  parseValidationErrors,
} from './validation';

describe('GeoJSON Schemas', () => {
  describe('GeoJSONPointSchema', () => {
    it('should validate a valid point', () => {
      const point = {
        type: 'Point' as const,
        coordinates: [78.4, 17.4],
      };
      expect(() => GeoJSONPointSchema.parse(point)).not.toThrow();
    });

    it('should reject invalid point type', () => {
      const point = {
        type: 'LineString',
        coordinates: [78.4, 17.4],
      };
      expect(() => GeoJSONPointSchema.parse(point)).toThrow();
    });

    it('should reject point with invalid coordinates', () => {
      const point = {
        type: 'Point' as const,
        coordinates: [78.4],
      };
      expect(() => GeoJSONPointSchema.parse(point)).toThrow();
    });
  });

  describe('GeoJSONLineStringSchema', () => {
    it('should validate a valid linestring', () => {
      const linestring = {
        type: 'LineString' as const,
        coordinates: [
          [78.4, 17.4],
          [78.41, 17.41],
        ],
      };
      expect(() => GeoJSONLineStringSchema.parse(linestring)).not.toThrow();
    });

    it('should reject linestring with less than 2 coordinates', () => {
      const linestring = {
        type: 'LineString' as const,
        coordinates: [[78.4, 17.4]],
      };
      expect(() => GeoJSONLineStringSchema.parse(linestring)).toThrow();
    });

    it('should validate linestring with multiple coordinates', () => {
      const linestring = {
        type: 'LineString' as const,
        coordinates: [
          [78.4, 17.4],
          [78.41, 17.41],
          [78.42, 17.42],
        ],
      };
      expect(() => GeoJSONLineStringSchema.parse(linestring)).not.toThrow();
    });
  });
});

describe('DirectionalFlowSchema', () => {
  it('should validate bidirectional flow', () => {
    const flow = {
      from: 'Miyapur',
      to: 'Kukatpalli',
      type: 'bidirectional' as const,
    };
    expect(() => DirectionalFlowSchema.parse(flow)).not.toThrow();
  });

  it('should validate one-way flow', () => {
    const flow = {
      from: 'Hitech City',
      to: 'Madhapur',
      type: 'one-way' as const,
    };
    expect(() => DirectionalFlowSchema.parse(flow)).not.toThrow();
  });

  it('should reject invalid flow type', () => {
    const flow = {
      from: 'Miyapur',
      to: 'Kukatpalli',
      type: 'invalid',
    };
    expect(() => DirectionalFlowSchema.parse(flow)).toThrow();
  });

  it('should reject missing from field', () => {
    const flow = {
      to: 'Kukatpalli',
      type: 'bidirectional',
    };
    expect(() => DirectionalFlowSchema.parse(flow)).toThrow();
  });
});

describe('RoadSchemaBase', () => {
  const validRoad = {
    id: 'road_001',
    name: 'Miyapur Main Road',
    type: 'major' as const,
    directional_flow: {
      from: 'Miyapur',
      to: 'Kukatpalli',
      type: 'bidirectional' as const,
    },
    connected_landmarks: ['landmark_001'],
    connected_roads: ['road_002'],
    learning_note: 'Primary arterial road',
    coordinates: {
      type: 'LineString' as const,
      coordinates: [
        [78.4, 17.4],
        [78.41, 17.41],
      ],
    },
  };

  it('should validate a valid road', () => {
    expect(() => RoadSchemaBase.parse(validRoad)).not.toThrow();
  });

  it('should reject road with invalid type', () => {
    const road = { ...validRoad, type: 'invalid' };
    expect(() => RoadSchemaBase.parse(road)).toThrow();
  });

  it('should reject road with learning note exceeding 200 characters', () => {
    const road = {
      ...validRoad,
      learning_note: 'a'.repeat(201),
    };
    expect(() => RoadSchemaBase.parse(road)).toThrow();
  });

  it('should reject road with coordinates outside geographic scope', () => {
    const road = {
      ...validRoad,
      coordinates: {
        type: 'LineString' as const,
        coordinates: [
          [50.0, 10.0], // Outside scope
          [50.1, 10.1],
        ],
      },
    };
    expect(() => RoadSchemaBase.parse(road)).toThrow();
  });

  it('should accept road with empty connected arrays', () => {
    const road = {
      ...validRoad,
      connected_landmarks: [],
      connected_roads: [],
    };
    expect(() => RoadSchemaBase.parse(road)).not.toThrow();
  });
});

describe('LandmarkSchemaBase', () => {
  const validLandmark = {
    id: 'landmark_001',
    name: 'Hitech City Metro Station',
    type: 'transit' as const,
    coordinates: {
      type: 'Point' as const,
      coordinates: [78.4, 17.4],
    },
    connected_roads: ['road_001'],
    description: 'Major transit hub',
  };

  it('should validate a valid landmark', () => {
    expect(() => LandmarkSchemaBase.parse(validLandmark)).not.toThrow();
  });

  it('should reject landmark with invalid type', () => {
    const landmark = { ...validLandmark, type: 'invalid' };
    expect(() => LandmarkSchemaBase.parse(landmark)).toThrow();
  });

  it('should reject landmark with description exceeding 150 characters', () => {
    const landmark = {
      ...validLandmark,
      description: 'a'.repeat(151),
    };
    expect(() => LandmarkSchemaBase.parse(landmark)).toThrow();
  });

  it('should reject landmark with coordinates outside geographic scope', () => {
    const landmark = {
      ...validLandmark,
      coordinates: {
        type: 'Point' as const,
        coordinates: [50.0, 10.0], // Outside scope
      },
    };
    expect(() => LandmarkSchemaBase.parse(landmark)).toThrow();
  });

  it('should validate all landmark types', () => {
    const types: Array<'transit' | 'commercial' | 'institutional' | 'geographic'> = [
      'transit',
      'commercial',
      'institutional',
      'geographic',
    ];

    types.forEach((type) => {
      const landmark = { ...validLandmark, type };
      expect(() => LandmarkSchemaBase.parse(landmark)).not.toThrow();
    });
  });
});

describe('Dataset Schemas', () => {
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

  describe('RoadsDatasetSchema', () => {
    it('should validate dataset with 10 roads', () => {
      const roads = Array.from({ length: 10 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));
      expect(() => RoadsDatasetSchema.parse(roads)).not.toThrow();
    });

    it('should validate dataset with 15 roads', () => {
      const roads = Array.from({ length: 15 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));
      expect(() => RoadsDatasetSchema.parse(roads)).not.toThrow();
    });

    it('should reject dataset with less than 10 roads', () => {
      const roads = Array.from({ length: 9 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));
      expect(() => RoadsDatasetSchema.parse(roads)).toThrow();
    });

    it('should reject dataset with more than 15 roads', () => {
      const roads = Array.from({ length: 16 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));
      expect(() => RoadsDatasetSchema.parse(roads)).toThrow();
    });
  });

  describe('LandmarksDatasetSchema', () => {
    it('should validate dataset with 8 landmarks', () => {
      const landmarks = Array.from({ length: 8 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));
      expect(() => LandmarksDatasetSchema.parse(landmarks)).not.toThrow();
    });

    it('should validate dataset with 12 landmarks', () => {
      const landmarks = Array.from({ length: 12 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));
      expect(() => LandmarksDatasetSchema.parse(landmarks)).not.toThrow();
    });

    it('should reject dataset with less than 8 landmarks', () => {
      const landmarks = Array.from({ length: 7 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));
      expect(() => LandmarksDatasetSchema.parse(landmarks)).toThrow();
    });

    it('should reject dataset with more than 12 landmarks', () => {
      const landmarks = Array.from({ length: 13 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));
      expect(() => LandmarksDatasetSchema.parse(landmarks)).toThrow();
    });
  });
});

describe('Validation Functions', () => {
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

  describe('validateRoadsDataset', () => {
    it('should validate a valid roads dataset', () => {
      const roads = Array.from({ length: 10 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));
      const result = validateRoadsDataset(roads);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect duplicate road IDs', () => {
      const roads = Array.from({ length: 10 }, (_, i) => ({
        ...validRoad,
        id: i < 5 ? 'road_001' : `road_${i}`,
      }));
      const result = validateRoadsDataset(roads);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should return errors for invalid roads', () => {
      const roads = [{ ...validRoad, type: 'invalid' }];
      const result = validateRoadsDataset(roads);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('validateLandmarksDataset', () => {
    it('should validate a valid landmarks dataset', () => {
      const landmarks = Array.from({ length: 8 }, (_, i) => ({
        ...validLandmark,
        id: `landmark_${i}`,
      }));
      const result = validateLandmarksDataset(landmarks);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect duplicate landmark IDs', () => {
      const landmarks = Array.from({ length: 8 }, (_, i) => ({
        ...validLandmark,
        id: i < 4 ? 'landmark_001' : `landmark_${i}`,
      }));
      const result = validateLandmarksDataset(landmarks);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('validateCrossReferences', () => {
    it('should validate valid cross-references', () => {
      const roads = [
        {
          ...validRoad,
          id: 'road_001',
          connected_landmarks: ['landmark_001'],
          connected_roads: [],
        },
      ];
      const landmarks = [
        {
          ...validLandmark,
          id: 'landmark_001',
          connected_roads: ['road_001'],
        },
      ];

      // Pad to minimum dataset sizes
      const paddedRoads = [
        ...roads,
        ...Array.from({ length: 9 }, (_, i) => ({
          ...validRoad,
          id: `road_${i + 2}`,
        })),
      ];
      const paddedLandmarks = [
        ...landmarks,
        ...Array.from({ length: 7 }, (_, i) => ({
          ...validLandmark,
          id: `landmark_${i + 2}`,
        })),
      ];

      const result = validateCrossReferences(paddedRoads, paddedLandmarks);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect missing landmark references', () => {
      const roads = [
        {
          ...validRoad,
          id: 'road_001',
          connected_landmarks: ['landmark_999'], // Non-existent
          connected_roads: [],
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

      const result = validateCrossReferences(roads, landmarks);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should detect missing road references', () => {
      const roads = Array.from({ length: 10 }, (_, i) => ({
        ...validRoad,
        id: `road_${i}`,
      }));
      const landmarks = [
        {
          ...validLandmark,
          id: 'landmark_001',
          connected_roads: ['road_999'], // Non-existent
        },
        ...Array.from({ length: 7 }, (_, i) => ({
          ...validLandmark,
          id: `landmark_${i + 2}`,
        })),
      ];

      const result = validateCrossReferences(roads, landmarks);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('parseValidationErrors', () => {
    it('should parse Zod errors correctly', () => {
      try {
        RoadSchemaBase.parse({ id: '', name: '' });
      } catch (error) {
        if (error instanceof Error && 'errors' in error) {
          const parsed = parseValidationErrors(error as unknown as import('zod').ZodError);
          expect(parsed.length).toBeGreaterThan(0);
          expect(parsed[0]).toHaveProperty('field');
          expect(parsed[0]).toHaveProperty('message');
          expect(parsed[0]).toHaveProperty('path');
        }
      }
    });
  });
});
