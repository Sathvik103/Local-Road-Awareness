# Data Loading and Validation Infrastructure Guide

## Overview

The Local Road Learning System includes a comprehensive data loading and validation infrastructure built with Zod schemas. This guide explains how to use the data loading system, validate datasets, and handle errors.

## Architecture

### Components

1. **Validation Module** (`src/utils/validation.ts`)
   - Zod schemas for roads and landmarks
   - Geographic scope validation
   - Cross-reference validation
   - Error parsing and formatting

2. **Data Loader Module** (`src/utils/dataLoader.ts`)
   - Async data loading from JSON files
   - Comprehensive error handling
   - Logging support
   - Cross-reference validation

3. **Data Layer** (`src/data/index.ts`)
   - High-level API for loading and accessing data
   - State management for datasets
   - Helper functions for data queries

## Validation Schemas

### Geographic Scope

The system validates that all coordinates fall within the Hyderabad corridor:
- **Longitude**: 78.3 to 78.5
- **Latitude**: 17.35 to 17.5
- **Tolerance**: ±0.0002 degrees (approximately ±20 meters)

### Road Schema

```typescript
{
  id: string;                    // Unique identifier
  name: string;                  // Road name
  type: 'major' | 'secondary' | 'connector';
  directional_flow: {
    from: string;               // Starting area
    to: string;                 // Ending area
    type: 'bidirectional' | 'one-way';
  };
  connected_landmarks: string[]; // Array of landmark IDs
  connected_roads: string[];     // Array of road IDs
  learning_note: string;         // Max 200 characters
  coordinates: {
    type: 'LineString';
    coordinates: [number, number][]; // At least 2 points
  };
}
```

### Landmark Schema

```typescript
{
  id: string;                    // Unique identifier
  name: string;                  // Landmark name
  type: 'transit' | 'commercial' | 'institutional' | 'geographic';
  coordinates: {
    type: 'Point';
    coordinates: [number, number];
  };
  connected_roads: string[];     // Array of road IDs
  description: string;           // Max 150 characters
}
```

### Dataset Constraints

- **Roads**: 10-15 roads per dataset
- **Landmarks**: 8-12 landmarks per dataset
- **Unique IDs**: All IDs must be unique within their dataset
- **Cross-references**: All referenced IDs must exist

## Usage

### Basic Data Loading

```typescript
import { loadData } from './data';

// Load data from JSON files
const result = await loadData(
  '/data/roads.json',
  '/data/landmarks.json'
);

if (result.success) {
  console.log(`Loaded ${result.roads.length} roads and ${result.landmarks.length} landmarks`);
} else {
  console.error('Data loading failed:', result.errors);
}
```

### Using the Data Layer

```typescript
import { getRoads, getLandmarks, isDataLoaded } from './data';

// Check if data is loaded
if (isDataLoaded()) {
  const roads = getRoads();
  const landmarks = getLandmarks();
  
  // Use the data
  roads.forEach(road => {
    console.log(`${road.name} (${road.type})`);
  });
}
```

### Custom Logger

```typescript
import { loadAllData, type Logger } from './utils/dataLoader';

const customLogger: Logger = {
  info: (message, data) => console.log(`[INFO] ${message}`, data),
  warn: (message, data) => console.warn(`[WARN] ${message}`, data),
  error: (message, data) => console.error(`[ERROR] ${message}`, data),
  debug: (message, data) => console.debug(`[DEBUG] ${message}`, data),
};

const result = await loadAllData(
  '/data/roads.json',
  '/data/landmarks.json',
  customLogger
);
```

### Validating Data Directly

```typescript
import {
  validateRoadsDataset,
  validateLandmarksDataset,
  validateCrossReferences,
  logValidationErrors
} from './utils/validation';

// Validate roads
const roadsValidation = validateRoadsDataset(roadsData);
if (!roadsValidation.valid) {
  logValidationErrors(roadsValidation.errors);
}

// Validate landmarks
const landmarksValidation = validateLandmarksDataset(landmarksData);
if (!landmarksValidation.valid) {
  logValidationErrors(landmarksValidation.errors);
}

// Validate cross-references
const crossRefValidation = validateCrossReferences(roadsData, landmarksData);
if (!crossRefValidation.valid) {
  logValidationErrors(crossRefValidation.errors);
}
```

## Error Handling

### Validation Errors

Validation errors include:
- **field**: The path to the invalid field (e.g., "roads[0].name")
- **message**: Human-readable error message
- **path**: Array representation of the field path

### Common Errors

1. **Coordinate Out of Scope**
   ```
   Road coordinates must fall within geographic scope (Miyapur, Kukatpalli, Hitech City, Madhapur)
   ```

2. **Invalid Enum Value**
   ```
   Road type must be "major", "secondary", or "connector"
   ```

3. **Missing Required Field**
   ```
   Road name is required
   ```

4. **String Length Exceeded**
   ```
   Learning note must be 200 characters or less
   ```

5. **Duplicate ID**
   ```
   Duplicate road ID: road_001
   ```

6. **Missing Reference**
   ```
   Referenced landmark ID does not exist: landmark_999
   ```

### Error Formatting

```typescript
import { formatValidationErrors, logValidationErrors } from './utils/dataLoader';

// Format errors as string
const errorString = formatValidationErrors(errors);
console.log(errorString);

// Log errors with custom logger
logValidationErrors(errors, customLogger);
```

## Data Files

### Location

Data files are stored in `public/data/`:
- `roads.json` - Road dataset
- `landmarks.json` - Landmark dataset

### Sample Data

Sample datasets are provided in `public/data/` with:
- 10 roads (major, secondary, connector types)
- 8 landmarks (transit, commercial, institutional types)
- Valid cross-references
- Coordinates within geographic scope

### Creating Custom Datasets

1. Create a JSON file with the correct schema
2. Ensure all coordinates are within geographic scope
3. Verify all IDs are unique
4. Verify all cross-references exist
5. Run validation to check for errors

Example:
```json
[
  {
    "id": "road_001",
    "name": "Main Road",
    "type": "major",
    "directional_flow": {
      "from": "Area A",
      "to": "Area B",
      "type": "bidirectional"
    },
    "connected_landmarks": ["landmark_001"],
    "connected_roads": [],
    "learning_note": "Primary arterial road",
    "coordinates": {
      "type": "LineString",
      "coordinates": [[78.4, 17.4], [78.41, 17.41]]
    }
  }
]
```

## Testing

### Running Tests

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test

# Run tests once
npm run test:run

# Run tests with UI
npm run test:ui
```

### Test Coverage

The validation and data loader modules include comprehensive tests:
- **54 unit tests** covering:
  - GeoJSON schema validation
  - Directional flow validation
  - Road and landmark schema validation
  - Dataset size constraints
  - Cross-reference validation
  - Error parsing and formatting
  - Data loading and error handling
  - Mock fetch scenarios

### Writing Custom Tests

```typescript
import { describe, it, expect } from 'vitest';
import { validateRoadsDataset } from './validation';

describe('Custom Validation Tests', () => {
  it('should validate custom road data', () => {
    const roads = [/* your test data */];
    const result = validateRoadsDataset(roads);
    expect(result.valid).toBe(true);
  });
});
```

## Performance Considerations

### Data Loading

- **Load Time**: Target < 2 seconds for full dataset
- **Memory**: All data loaded into memory on startup
- **Caching**: Derived data (junctions, graph) cached after loading

### Validation

- **Validation Time**: < 100ms for typical datasets
- **Lazy Validation**: Cross-references validated only after both datasets load
- **Error Reporting**: All errors collected before returning

## Troubleshooting

### Common Issues

1. **"Dataset must contain at least 10 roads"**
   - Ensure roads.json has at least 10 roads
   - Check that all roads have valid schemas

2. **"Referenced landmark ID does not exist"**
   - Verify all landmark IDs in connected_landmarks exist in landmarks.json
   - Check for typos in ID references

3. **"Coordinates must fall within geographic scope"**
   - Verify coordinates are within bounds: lng 78.3-78.5, lat 17.35-17.5
   - Check for coordinate order (longitude first, then latitude)

4. **"HTTP error! status: 404"**
   - Verify data files exist at specified URLs
   - Check file paths are correct
   - Ensure files are served by the web server

### Debug Mode

Enable debug logging to troubleshoot issues:

```typescript
const debugLogger: Logger = {
  info: (msg, data) => console.log(`[INFO] ${msg}`, data),
  warn: (msg, data) => console.warn(`[WARN] ${msg}`, data),
  error: (msg, data) => console.error(`[ERROR] ${msg}`, data),
  debug: (msg, data) => console.debug(`[DEBUG] ${msg}`, data),
};

const result = await loadAllData(
  '/data/roads.json',
  '/data/landmarks.json',
  debugLogger
);
```

## API Reference

### Validation Functions

#### `validateRoadsDataset(roads: unknown)`
Validates a roads dataset against schema and constraints.

**Returns**: `{ valid: boolean; errors: ValidationError[] }`

#### `validateLandmarksDataset(landmarks: unknown)`
Validates a landmarks dataset against schema and constraints.

**Returns**: `{ valid: boolean; errors: ValidationError[] }`

#### `validateCrossReferences(roads: unknown, landmarks: unknown)`
Validates cross-references between roads and landmarks.

**Returns**: `{ valid: boolean; errors: ValidationError[] }`

#### `parseValidationErrors(error: z.ZodError)`
Parses Zod validation errors into readable format.

**Returns**: `ValidationError[]`

### Data Loader Functions

#### `loadRoadsDataset(url: string, logger?: Logger)`
Loads and validates roads dataset from URL.

**Returns**: `Promise<{ data: Road[]; errors: ValidationError[] }>`

#### `loadLandmarksDataset(url: string, logger?: Logger)`
Loads and validates landmarks dataset from URL.

**Returns**: `Promise<{ data: Landmark[]; errors: ValidationError[] }>`

#### `loadAllData(roadsUrl: string, landmarksUrl: string, logger?: Logger)`
Loads and validates both datasets with cross-reference checking.

**Returns**: `Promise<DataLoadingResult>`

#### `formatValidationErrors(errors: ValidationError[])`
Formats validation errors as readable string.

**Returns**: `string`

#### `logValidationErrors(errors: ValidationError[], logger?: Logger)`
Logs validation errors using provided logger.

**Returns**: `void`

### Data Layer Functions

#### `loadData(roadsUrl: string, landmarksUrl: string, logger?: Logger)`
High-level function to load all data.

**Returns**: `Promise<DataLoadingResult>`

#### `getRoads()`
Gets current roads dataset.

**Returns**: `Road[]`

#### `getLandmarks()`
Gets current landmarks dataset.

**Returns**: `Landmark[]`

#### `isDataLoaded()`
Checks if data is loaded.

**Returns**: `boolean`

## Requirements Mapping

This infrastructure implements the following requirements:

- **Requirement 2.3-2.5**: Road dataset validation
- **Requirement 3.3-3.4**: Landmark dataset validation
- **Requirement 15.1-15.9**: Data accuracy and validation
- **Requirement 19.1-19.5**: Road data schema
- **Requirement 20.1-20.4**: Landmark data schema

## Next Steps

After setting up data loading:

1. **Implement Junction Derivation** (Task 2.4)
   - Use loaded roads to derive junction points
   - Build connectivity graph

2. **Implement Graph Construction** (Task 2.5)
   - Create graph data structure for routing
   - Implement edge weights and directional constraints

3. **Implement Map Rendering** (Phase 3)
   - Render roads and landmarks on Mapbox GL JS
   - Apply styling based on type

4. **Implement Interactions** (Phase 4)
   - Handle road/landmark clicks
   - Display information in UI panel
