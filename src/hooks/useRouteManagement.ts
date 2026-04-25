import { useCallback } from 'react';
import { useAppContext } from '../context';
import type { RouteState, Direction, Road } from '../types';

/**
 * Custom hook for route management
 * Provides functions to compute, visualize, and clear routes
 */
export const useRouteManagement = () => {
  const {
    routeState,
    setRouteComputing,
    setRouteFound,
    setRouteFailed,
    clearRoute: clearRouteState,
  } = useAppContext();

  /**
   * Compute route between start and end points
   * This is a placeholder that will be called by the routing engine
   */
  const computeRoute = useCallback(
    async (
      startPointId: string,   // will be used in Phase 6
      endPointId: string,     // will be used in Phase 6
      roads: Road[]           // will be used in Phase 6
    ): Promise<{ path: string[]; roadSequence: Road[]; directions: Direction[]; distance: number } | null> => {
      // Suppress "declared but never read" until Phase 6 wires the real algorithm
      void startPointId; void endPointId; void roads;

      setRouteComputing();

      try {
        // Routing engine implemented in Phase 6
        return null;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to compute route';
        setRouteFailed(errorMessage);
        return null;
      }
    },
    [setRouteComputing, setRouteFailed]
  );

  /**
   * Set route as found with computed path
   */
  const setRoute = useCallback(
    (route: RouteState['route']) => {
      if (route) {
        setRouteFound(route);
      }
    },
    [setRouteFound]
  );

  /**
   * Clear the current route
   */
  const clearRoute = useCallback(() => {
    clearRouteState();
  }, [clearRouteState]);

  /**
   * Get route status
   */
  const getRouteStatus = useCallback(() => {
    return routeState.status;
  }, [routeState.status]);

  /**
   * Check if route is currently being computed
   */
  const isComputingRoute = useCallback(() => {
    return routeState.status === 'COMPUTING_ROUTE';
  }, [routeState.status]);

  /**
   * Check if route has been found
   */
  const hasRoute = useCallback(() => {
    return routeState.status === 'ROUTE_FOUND' && routeState.route !== null;
  }, [routeState.status, routeState.route]);

  /**
   * Get route error message
   */
  const getRouteError = useCallback(() => {
    return routeState.error;
  }, [routeState.error]);

  return {
    computeRoute,
    setRoute,
    clearRoute,
    getRouteStatus,
    isComputingRoute,
    hasRoute,
    getRouteError,
    routeState,
  };
};
