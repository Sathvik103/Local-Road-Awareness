/**
 * Zod schemas for data validation
 * Validates roads, landmarks, and their connections
 */

import { z } from 'zod';

// Geographic scope boundaries (Miyapur, Kukatpalli, Hitech City, Madhapur)
// Approximate bounds for the Hyderabad corridor
const GEO_BOUNDS = {
  minLng: 78.3,
  maxLng: 78.5,
  minLat: 17.35,
  maxLat: 17.5,
};

// Tolerance for coordinate validation (±20 meters ≈ 0.0002 degrees)
const COORDINATE_TOLERANCE = 0.0002;

/**
 * GeoJSON Point schema
 */
export const GeoJSONPointSchema = z.object({
  type: z.literal('Point'),
  coordinates: z.tuple([z.number(), z.number()]),
});

/**
 * GeoJSON LineString schema
 */
export const GeoJSONLineStringSchema = z.object({
  type: z.literal('LineString'),
  coordinates: z.array(z.tuple([z.number(), z.number()])).min(2),
});

/**
 * Validates that coordinates fall within geographic scope
 */
const validateCoordinateInScope = (coord: [number, number]) => {
  const [lng, lat] = coord;
  return (
    lng >= GEO_BOUNDS.minLng - COORDINATE_TOLERANCE &&
    lng <= GEO_BOUNDS.maxLng + COORDINATE_TOLERANCE &&
    lat >= GEO_BOUNDS.minLat - COORDINATE_TOLERANCE &&
    lat <= GEO_BOUNDS.maxLat + COORDINATE_TOLERANCE
  );
};

/**
 * Validates that all coordinates in a LineString are within scope
 */
const validateLineStringInScope = (lineString: { type: 'LineString'; coordinates: [number, number][] }) => {
  return lineString.coordinates.every(validateCoordinateInScope);
};

/**
 * Validates that a Point is within scope
 */
const validatePointInScope = (point: { type: 'Point'; coordinates: [number, number] }) => {
  return validateCoordinateInScope(point.coordinates);
};

/**
 * Directional flow schema
 */
export const DirectionalFlowSchema = z.object({
  from: z.string().min(1, 'Starting area is required'),
  to: z.string().min(1, 'Ending area is required'),
  type: z.enum(['bidirectional', 'one-way']),
});

/**
 * Road schema (without reference validation)
 */
export const RoadSchemaBase = z.object({
  id: z.string().min(1, 'Road ID is required'),
  name: z.string().min(1, 'Road name is required'),
  type: z.enum(['major', 'secondary', 'connector']),
  directional_flow: DirectionalFlowSchema,
  connected_landmarks: z.array(z.string()),
  connected_roads: z.array(z.string()),
  learning_note: z.string().max(200, 'Learning note must be 200 characters or less'),
  coordinates: GeoJSONLineStringSchema.refine(
    validateLineStringInScope,
    'Road coordinates must fall within geographic scope (Miyapur, Kukatpalli, Hitech City, Madhapur)'
  ),
});

/**
 * Landmark schema (without reference validation)
 */
export const LandmarkSchemaBase = z.object({
  id: z.string().min(1, 'Landmark ID is required'),
  name: z.string().min(1, 'Landmark name is required'),
  type: z.enum(['transit', 'commercial', 'institutional', 'geographic']),
  coordinates: GeoJSONPointSchema.refine(
    validatePointInScope,
    'Landmark coordinates must fall within geographic scope (Miyapur, Kukatpalli, Hitech City, Madhapur)'
  ),
  connected_roads: z.array(z.string()),
  description: z.string().max(150, 'Description must be 150 characters or less'),
});

/**
 * Road schema with reference validation
 */
export const RoadSchema = RoadSchemaBase.extend({
  connected_landmarks: z.array(z.string()),
  connected_roads: z.array(z.string()),
});

/**
 * Landmark schema with reference validation
 */
export const LandmarkSchema = LandmarkSchemaBase.extend({
  connected_roads: z.array(z.string()),
});

/**
 * Dataset schemas
 */
export const RoadsDatasetSchema = z.array(RoadSchema).min(10, 'Dataset must contain at least 10 roads').max(15, 'Dataset must contain at most 15 roads');

export const LandmarksDatasetSchema = z
  .array(LandmarkSchema)
  .min(8, 'Dataset must contain at least 8 landmarks')
  .max(12, 'Dataset must contain at most 12 landmarks');

/**
 * Validation error type
 */
export interface ValidationError {
  field: string;
  message: string;
  path: (string | number)[];
}

/**
 * Parse validation errors from Zod
 */
export function parseValidationErrors(error: z.ZodError<unknown>): ValidationError[] {
  const errors = error.issues || [];
  if (!Array.isArray(errors) || errors.length === 0) {
    return [
      {
        field: 'unknown',
        message: 'Unknown validation error',
        path: [],
      },
    ];
  }
  return errors.map((err: z.ZodIssue) => ({
    field: err.path.map(String).join('.') || 'unknown',
    message: err.message,
    path: err.path.filter((p): p is string | number => typeof p !== 'symbol'),
  }));
}

/**
 * Validate roads dataset with reference checking
 */
export function validateRoadsDataset(roads: unknown): { valid: boolean; errors: ValidationError[] } {
  try {
    const parsed = RoadsDatasetSchema.parse(roads);

    // Check for duplicate IDs
    const ids = new Set<string>();
    for (const road of parsed) {
      if (ids.has(road.id)) {
        return {
          valid: false,
          errors: [
            {
              field: 'id',
              message: `Duplicate road ID: ${road.id}`,
              path: ['roads'],
            },
          ],
        };
      }
      ids.add(road.id);
    }

    return { valid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, errors: parseValidationErrors(error) };
    }
    return {
      valid: false,
      errors: [
        {
          field: 'unknown',
          message: 'Unknown validation error',
          path: [],
        },
      ],
    };
  }
}

/**
 * Validate landmarks dataset with reference checking
 */
export function validateLandmarksDataset(landmarks: unknown): { valid: boolean; errors: ValidationError[] } {
  try {
    const parsed = LandmarksDatasetSchema.parse(landmarks);

    // Check for duplicate IDs
    const ids = new Set<string>();
    for (const landmark of parsed) {
      if (ids.has(landmark.id)) {
        return {
          valid: false,
          errors: [
            {
              field: 'id',
              message: `Duplicate landmark ID: ${landmark.id}`,
              path: ['landmarks'],
            },
          ],
        };
      }
      ids.add(landmark.id);
    }

    return { valid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, errors: parseValidationErrors(error) };
    }
    return {
      valid: false,
      errors: [
        {
          field: 'unknown',
          message: 'Unknown validation error',
          path: [],
        },
      ],
    };
  }
}

/**
 * Validate cross-references between roads and landmarks
 */
export function validateCrossReferences(
  roads: unknown,
  landmarks: unknown
): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  try {
    const parsedRoads = RoadsDatasetSchema.parse(roads);
    const parsedLandmarks = LandmarksDatasetSchema.parse(landmarks);

    const roadIds = new Set(parsedRoads.map((r) => r.id));
    const landmarkIds = new Set(parsedLandmarks.map((l) => l.id));

    // Check road references in roads
    for (let i = 0; i < parsedRoads.length; i++) {
      const road = parsedRoads[i];
      for (const connectedRoadId of road.connected_roads) {
        if (!roadIds.has(connectedRoadId)) {
          errors.push({
            field: `roads[${i}].connected_roads`,
            message: `Referenced road ID does not exist: ${connectedRoadId}`,
            path: ['roads', i, 'connected_roads'],
          });
        }
      }

      // Check landmark references in roads
      for (const connectedLandmarkId of road.connected_landmarks) {
        if (!landmarkIds.has(connectedLandmarkId)) {
          errors.push({
            field: `roads[${i}].connected_landmarks`,
            message: `Referenced landmark ID does not exist: ${connectedLandmarkId}`,
            path: ['roads', i, 'connected_landmarks'],
          });
        }
      }
    }

    // Check road references in landmarks
    for (let i = 0; i < parsedLandmarks.length; i++) {
      const landmark = parsedLandmarks[i];
      for (const connectedRoadId of landmark.connected_roads) {
        if (!roadIds.has(connectedRoadId)) {
          errors.push({
            field: `landmarks[${i}].connected_roads`,
            message: `Referenced road ID does not exist: ${connectedRoadId}`,
            path: ['landmarks', i, 'connected_roads'],
          });
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, errors: parseValidationErrors(error) };
    }
    return {
      valid: false,
      errors: [
        {
          field: 'unknown',
          message: 'Unknown validation error during cross-reference check',
          path: [],
        },
      ],
    };
  }
}
