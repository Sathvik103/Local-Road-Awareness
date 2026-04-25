import { useCallback } from 'react';
import { useAppContext } from '../context';
import type { SelectedElement, Road, Landmark, Junction } from '../types';

/**
 * Custom hook for map interaction handlers
 * Provides functions to handle road, landmark, and junction clicks
 */
export const useMapInteractions = () => {
  const {
    selectElement,
    deselectElement,
    setRouteStartPoint,
    setRouteEndPoint,
    setRouteComputing,
    routeState,
  } = useAppContext();

  /**
   * Handle road click
   * Updates selected element state and manages route state
   */
  const handleRoadClick = useCallback(
    (road: Road) => {
      const selectedElement: SelectedElement = {
        type: 'road',
        id: road.id,
        data: road,
      };

      // If in route selection mode, handle route point selection
      if (routeState.status === 'AWAITING_START_POINT') {
        setRouteStartPoint(selectedElement);
      } else if (routeState.status === 'START_POINT_SELECTED') {
        // Check if same element clicked twice (toggle)
        if (routeState.startPoint?.id === road.id) {
          deselectElement();
          return;
        }
        setRouteEndPoint(selectedElement);
        setRouteComputing();
      } else {
        // Normal selection mode
        selectElement(selectedElement);
      }
    },
    [routeState, selectElement, deselectElement, setRouteStartPoint, setRouteEndPoint, setRouteComputing]
  );

  /**
   * Handle landmark click
   * Updates selected element state and manages route state
   */
  const handleLandmarkClick = useCallback(
    (landmark: Landmark) => {
      const selectedElement: SelectedElement = {
        type: 'landmark',
        id: landmark.id,
        data: landmark,
      };

      // If in route selection mode, handle route point selection
      if (routeState.status === 'AWAITING_START_POINT') {
        setRouteStartPoint(selectedElement);
      } else if (routeState.status === 'START_POINT_SELECTED') {
        // Check if same element clicked twice (toggle)
        if (routeState.startPoint?.id === landmark.id) {
          deselectElement();
          return;
        }
        setRouteEndPoint(selectedElement);
        setRouteComputing();
      } else {
        // Normal selection mode
        selectElement(selectedElement);
      }
    },
    [routeState, selectElement, deselectElement, setRouteStartPoint, setRouteEndPoint, setRouteComputing]
  );

  /**
   * Handle junction click
   * Updates selected element state
   */
  const handleJunctionClick = useCallback(
    (junction: Junction) => {
      const selectedElement: SelectedElement = {
        type: 'junction',
        id: junction.id,
        data: junction,
      };

      selectElement(selectedElement);
    },
    [selectElement]
  );

  /**
   * Handle empty map area click
   * Deselects current element
   */
  const handleMapClick = useCallback(() => {
    deselectElement();
  }, [deselectElement]);

  return {
    handleRoadClick,
    handleLandmarkClick,
    handleJunctionClick,
    handleMapClick,
  };
};
