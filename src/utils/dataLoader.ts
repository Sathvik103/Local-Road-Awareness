/**
 * Data loader module for importing and validating JSON datasets
 * Handles loading roads and landmarks with comprehensive error handling and logging
 */

import type { Road, Landmark } from '../types';
import { validateRoadsDataset, validateLandmarksDataset, validateCrossReferences, type ValidationError } from './validation';

/**
 * Logger interface for flexible logging
 */
export interface Logger {
  info(message: string, data?: unknown): void;
  warn(message: string, data?: unknown): void;
  error(message: string, data?: unknown): void;
  debug(message: string, data?: unknown): void;
}

/**
 * Default console-based logger
 */
const defaultLogger: Logger = {
  info: (message, data) => console.info(`[INFO] ${message}`, data || ''),
  warn: (message, data) => console.warn(`[WARN] ${message}`, data || ''),
  error: (message, data) => console.error(`[ERROR] ${message}`, data || ''),
  debug: (message, data) => console.debug(`[DEBUG] ${message}`, data || ''),
};

/**
 * Data loading result
 */
export interface DataLoadingResult {
  success: boolean;
  roads: Road[];
  landmarks: Landmark[];
  errors: ValidationError[];
  warnings: string[];
}

/**
 * Load roads dataset from JSON
 */
export async function loadRoadsDataset(url: string, logger: Logger = defaultLogger): Promise<{ data: Road[]; errors: ValidationError[] }> {
  try {
    logger.info(`Loading roads dataset from: ${url}`);

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    logger.debug('Roads dataset loaded', { count: Array.isArray(data) ? data.length : 'unknown' });

    // Validate roads dataset
    const validation = validateRoadsDataset(data);

    if (!validation.valid) {
      logger.error('Roads dataset validation failed', { errors: validation.errors });
      return { data: [], errors: validation.errors };
    }

    logger.info(`Roads dataset validated successfully (${data.length} roads)`);
    return { data, errors: [] };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error(`Failed to load roads dataset: ${errorMessage}`);
    return {
      data: [],
      errors: [
        {
          field: 'roads',
          message: `Failed to load roads dataset: ${errorMessage}`,
          path: [],
        },
      ],
    };
  }
}

/**
 * Load landmarks dataset from JSON
 */
export async function loadLandmarksDataset(url: string, logger: Logger = defaultLogger): Promise<{ data: Landmark[]; errors: ValidationError[] }> {
  try {
    logger.info(`Loading landmarks dataset from: ${url}`);

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    logger.debug('Landmarks dataset loaded', { count: Array.isArray(data) ? data.length : 'unknown' });

    // Validate landmarks dataset
    const validation = validateLandmarksDataset(data);

    if (!validation.valid) {
      logger.error('Landmarks dataset validation failed', { errors: validation.errors });
      return { data: [], errors: validation.errors };
    }

    logger.info(`Landmarks dataset validated successfully (${data.length} landmarks)`);
    return { data, errors: [] };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error(`Failed to load landmarks dataset: ${errorMessage}`);
    return {
      data: [],
      errors: [
        {
          field: 'landmarks',
          message: `Failed to load landmarks dataset: ${errorMessage}`,
          path: [],
        },
      ],
    };
  }
}

/**
 * Load and validate all data
 * Performs comprehensive validation including cross-references
 */
export async function loadAllData(
  roadsUrl: string,
  landmarksUrl: string,
  logger: Logger = defaultLogger
): Promise<DataLoadingResult> {
  logger.info('Starting data loading process');

  const warnings: string[] = [];
  const allErrors: ValidationError[] = [];

  // Load roads
  const roadsResult = await loadRoadsDataset(roadsUrl, logger);
  if (roadsResult.errors.length > 0) {
    allErrors.push(...roadsResult.errors);
  }

  // Load landmarks
  const landmarksResult = await loadLandmarksDataset(landmarksUrl, logger);
  if (landmarksResult.errors.length > 0) {
    allErrors.push(...landmarksResult.errors);
  }

  // If either dataset failed to load, return early
  if (roadsResult.data.length === 0 || landmarksResult.data.length === 0) {
    logger.error('Data loading failed: One or more datasets could not be loaded');
    return {
      success: false,
      roads: [],
      landmarks: [],
      errors: allErrors,
      warnings,
    };
  }

  // Validate cross-references
  logger.info('Validating cross-references between roads and landmarks');
  const crossRefValidation = validateCrossReferences(roadsResult.data, landmarksResult.data);

  if (!crossRefValidation.valid) {
    logger.error('Cross-reference validation failed', { errors: crossRefValidation.errors });
    allErrors.push(...crossRefValidation.errors);
  }

  // Check for warnings
  if (roadsResult.data.length < 10) {
    const warning = `Warning: Roads dataset contains only ${roadsResult.data.length} roads (minimum recommended: 10)`;
    warnings.push(warning);
    logger.warn(warning);
  }

  if (landmarksResult.data.length < 8) {
    const warning = `Warning: Landmarks dataset contains only ${landmarksResult.data.length} landmarks (minimum recommended: 8)`;
    warnings.push(warning);
    logger.warn(warning);
  }

  const success = allErrors.length === 0;

  if (success) {
    logger.info('Data loading completed successfully', {
      roads: roadsResult.data.length,
      landmarks: landmarksResult.data.length,
    });
  } else {
    logger.error('Data loading completed with errors', { errorCount: allErrors.length });
  }

  return {
    success,
    roads: roadsResult.data,
    landmarks: landmarksResult.data,
    errors: allErrors,
    warnings,
  };
}

/**
 * Format validation errors for display
 */
export function formatValidationErrors(errors: ValidationError[]): string {
  if (errors.length === 0) {
    return 'No errors';
  }

  return errors.map((err) => `${err.field}: ${err.message}`).join('\n');
}

/**
 * Log validation errors
 */
export function logValidationErrors(errors: ValidationError[], logger: Logger = defaultLogger): void {
  if (errors.length === 0) {
    logger.info('No validation errors');
    return;
  }

  logger.error(`Validation failed with ${errors.length} error(s):`);
  errors.forEach((err, index) => {
    logger.error(`  ${index + 1}. [${err.field}] ${err.message}`);
  });
}
