/**
 * AppContext definition – type and context object only.
 * Kept separate so AppContext.tsx can export only the AppProvider component
 * (required by the react-refresh/only-export-components ESLint rule).
 */
import { createContext } from 'react';
import type {
  SelectedElement,
  RouteState,
  TourState,
  LearningPrompt,
  MapViewState,
} from '../types';

export interface AppContextType {
  // Selected element state
  selectedElement: SelectedElement;
  selectElement: (element: SelectedElement) => void;
  deselectElement: () => void;

  // Route state
  routeState: RouteState;
  setRouteStartPoint: (element: SelectedElement) => void;
  setRouteEndPoint: (element: SelectedElement) => void;
  setRouteComputing: () => void;
  setRouteFound: (route: RouteState['route']) => void;
  setRouteFailed: (error: string) => void;
  clearRoute: () => void;

  // Tour state
  tourState: TourState;
  startTour: (sequence: TourState['sequence']) => void;
  nextTourStep: () => void;
  exitTour: () => void;

  // Learning prompt state
  learningPrompt: LearningPrompt | null;
  setLearningPrompt: (prompt: LearningPrompt | null) => void;

  // Map view state
  mapViewState: MapViewState;
  setMapCenter: (center: [number, number]) => void;
  setMapZoom: (zoom: number) => void;
  setMapBounds: (bounds: [[number, number], [number, number]]) => void;
  setHoveredElement: (element: SelectedElement | null) => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);
