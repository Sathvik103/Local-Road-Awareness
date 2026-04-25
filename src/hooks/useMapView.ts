import { useCallback } from 'react';
import { useAppContext } from '../context';
import type { SelectedElement } from '../types';

/**
 * Custom hook for map view management
 * Provides functions to control map center, zoom, bounds, and hover state
 */
export const useMapView = () => {
  const { mapViewState, setMapCenter, setMapZoom, setMapBounds, setHoveredElement } = useAppContext();

  /**
   * Set map center
   */
  const updateMapCenter = useCallback(
    (center: [number, number]) => {
      setMapCenter(center);
    },
    [setMapCenter]
  );

  /**
   * Set map zoom level
   */
  const updateMapZoom = useCallback(
    (zoom: number) => {
      setMapZoom(zoom);
    },
    [setMapZoom]
  );

  /**
   * Zoom in (increase zoom by 1)
   */
  const zoomIn = useCallback(() => {
    setMapZoom(mapViewState.zoom + 1);
  }, [mapViewState.zoom, setMapZoom]);

  /**
   * Zoom out (decrease zoom by 1)
   */
  const zoomOut = useCallback(() => {
    setMapZoom(Math.max(mapViewState.zoom - 1, 0));
  }, [mapViewState.zoom, setMapZoom]);

  /**
   * Set map bounds
   */
  const updateMapBounds = useCallback(
    (bounds: [[number, number], [number, number]]) => {
      setMapBounds(bounds);
    },
    [setMapBounds]
  );

  /**
   * Reset map to default view (geographic scope)
   */
  const resetMapView = useCallback(() => {
    // Default center for Hyderabad corridor
    setMapCenter([78.3915, 17.3850]);
    setMapZoom(12);
    setMapBounds([
      [78.3, 17.3],
      [78.5, 17.5],
    ]);
  }, [setMapCenter, setMapZoom, setMapBounds]);

  /**
   * Set hovered element
   */
  const setHovered = useCallback(
    (element: SelectedElement | null) => {
      setHoveredElement(element);
    },
    [setHoveredElement]
  );

  /**
   * Get current map center
   */
  const getMapCenter = useCallback(() => {
    return mapViewState.center;
  }, [mapViewState.center]);

  /**
   * Get current map zoom
   */
  const getMapZoom = useCallback(() => {
    return mapViewState.zoom;
  }, [mapViewState.zoom]);

  /**
   * Get current map bounds
   */
  const getMapBounds = useCallback(() => {
    return mapViewState.bounds;
  }, [mapViewState.bounds]);

  /**
   * Get hovered element
   */
  const getHoveredElement = useCallback(() => {
    return mapViewState.hoveredElement;
  }, [mapViewState.hoveredElement]);

  return {
    updateMapCenter,
    updateMapZoom,
    zoomIn,
    zoomOut,
    updateMapBounds,
    resetMapView,
    setHovered,
    getMapCenter,
    getMapZoom,
    getMapBounds,
    getHoveredElement,
    mapViewState,
  };
};
