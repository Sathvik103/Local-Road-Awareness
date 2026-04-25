/**
 * AppProvider
 *
 * Provides global application state via React Context.
 * This file exports ONLY the AppProvider component so that
 * react-refresh/only-export-components is satisfied.
 *
 * The context object (AppContext) and its type (AppContextType) live in
 * appContextDef.ts; the consumer hook (useAppContext) lives in useAppContext.ts.
 */
import React, { useState, useCallback, type ReactNode } from 'react';
import type { SelectedElement, RouteState, TourState, LearningPrompt } from '../types';
import { AppContext, type AppContextType } from './appContextDef';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // ── Selected element ──────────────────────────────────────────────────────
  const [selectedElement, setSelectedElement] = useState<SelectedElement>({
    type: null,
    id: null,
    data: null,
  });

  const selectElement = useCallback((element: SelectedElement) => {
    setSelectedElement(element);
  }, []);

  const deselectElement = useCallback(() => {
    setSelectedElement({ type: null, id: null, data: null });
  }, []);

  // ── Route state ───────────────────────────────────────────────────────────
  const [routeState, setRouteState] = useState<RouteState>({
    status: 'AWAITING_START_POINT',
    startPoint: null,
    endPoint: null,
    route: null,
    error: null,
  });

  const setRouteStartPoint = useCallback((element: SelectedElement) => {
    setRouteState(prev => ({ ...prev, status: 'START_POINT_SELECTED', startPoint: element }));
  }, []);

  const setRouteEndPoint = useCallback((element: SelectedElement) => {
    setRouteState(prev => ({ ...prev, endPoint: element }));
  }, []);

  const setRouteComputing = useCallback(() => {
    setRouteState(prev => ({ ...prev, status: 'COMPUTING_ROUTE' }));
  }, []);

  const setRouteFound = useCallback((route: RouteState['route']) => {
    setRouteState(prev => ({ ...prev, status: 'ROUTE_FOUND', route, error: null }));
  }, []);

  const setRouteFailed = useCallback((error: string) => {
    setRouteState(prev => ({ ...prev, status: 'ROUTE_FAILED', error }));
  }, []);

  const clearRoute = useCallback(() => {
    setRouteState({
      status: 'AWAITING_START_POINT',
      startPoint: null,
      endPoint: null,
      route: null,
      error: null,
    });
  }, []);

  // ── Tour state ────────────────────────────────────────────────────────────
  const [tourState, setTourState] = useState<TourState>({
    active: false,
    currentStep: 0,
    sequence: [],
    completed: false,
  });

  const startTour = useCallback((sequence: TourState['sequence']) => {
    setTourState({ active: true, currentStep: 0, sequence, completed: false });
  }, []);

  const nextTourStep = useCallback(() => {
    setTourState(prev => {
      const next = prev.currentStep + 1;
      if (next >= prev.sequence.length) return { ...prev, active: false, completed: true };
      return { ...prev, currentStep: next };
    });
  }, []);

  const exitTour = useCallback(() => {
    setTourState({ active: false, currentStep: 0, sequence: [], completed: false });
  }, []);

  // ── Learning prompt ───────────────────────────────────────────────────────
  const [learningPrompt, setLearningPrompt] = useState<LearningPrompt | null>(null);

  // ── Map view state ────────────────────────────────────────────────────────
  const [mapViewState, setMapViewState] = useState<AppContextType['mapViewState']>({
    center: [78.381, 17.432],
    zoom: 13,
    bounds: [[78.30, 17.35], [78.46, 17.50]],
    hoveredElement: null,
  });

  const setMapCenter = useCallback((center: [number, number]) => {
    setMapViewState(prev => ({ ...prev, center }));
  }, []);

  const setMapZoom = useCallback((zoom: number) => {
    setMapViewState(prev => ({ ...prev, zoom }));
  }, []);

  const setMapBounds = useCallback((bounds: [[number, number], [number, number]]) => {
    setMapViewState(prev => ({ ...prev, bounds }));
  }, []);

  const setHoveredElement = useCallback((element: SelectedElement | null) => {
    setMapViewState(prev => ({ ...prev, hoveredElement: element }));
  }, []);

  // ── Context value ─────────────────────────────────────────────────────────
  const value: AppContextType = {
    selectedElement, selectElement, deselectElement,
    routeState, setRouteStartPoint, setRouteEndPoint,
    setRouteComputing, setRouteFound, setRouteFailed, clearRoute,
    tourState, startTour, nextTourStep, exitTour,
    learningPrompt, setLearningPrompt,
    mapViewState, setMapCenter, setMapZoom, setMapBounds, setHoveredElement,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
