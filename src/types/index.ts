/**
 * Type definitions for the Local Road Learning System
 */

// Road types
export type RoadType = 'primary' | 'secondary' | 'local';
export type DirectionalFlowType = 'bidirectional' | 'one-way';

export interface DirectionalFlow {
  from: string;
  to: string;
  type: DirectionalFlowType;
}

export interface Road {
  id: string;
  name: string;
  type: RoadType;
  directional_flow: DirectionalFlow;
  connected_landmarks: string[];
  connected_roads: string[];
  learning_note: string;
  coordinates: GeoJSONLineString;
}

// Landmark types
export type LandmarkType = 'transit' | 'residential' | 'institution' | 'business' | 'area' | 'food';

export interface Landmark {
  id: string;
  name: string;
  type: LandmarkType;
  coordinates: GeoJSONPoint;
  connected_roads: string[];
  description: string;
  where_this_leads?: string;
  nearby_places?: string[];
}

// Junction
export interface Junction {
  id: string;
  coordinates: GeoJSONPoint;
  connected_roads: string[];
}

// GeoJSON types
export interface GeoJSONPoint {
  type: 'Point';
  coordinates: [number, number];
}

export interface GeoJSONLineString {
  type: 'LineString';
  coordinates: [number, number][];
}

export interface GeoJSONFeature<T = Record<string, unknown>> {
  type: 'Feature';
  geometry: T;
  properties: Record<string, unknown>;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

// Application state types
export interface SelectedElement {
  type: 'road' | 'landmark' | 'junction' | null;
  id: string | null;
  data: Road | Landmark | Junction | null;
}

export interface RouteState {
  status: 'AWAITING_START_POINT' | 'START_POINT_SELECTED' | 'COMPUTING_ROUTE' | 'ROUTE_FOUND' | 'ROUTE_FAILED';
  startPoint: SelectedElement | null;
  endPoint: SelectedElement | null;
  route: {
    path: string[];
    roadSequence: Road[];
    directions: Direction[];
    distance: number;
  } | null;
  error: string | null;
}

export interface Direction {
  step: number;
  instruction: string;
  distance: number;
}

export interface TourState {
  active: boolean;
  currentStep: number;
  sequence: TourStep[];
  completed: boolean;
}

export interface TourStep {
  stepNumber: number;
  elementType: 'road' | 'landmark';
  elementId: string;
  title: string;
  message: string;
  duration: number;
}

export interface LearningPrompt {
  id: string;
  elementId: string;
  elementType: 'road' | 'landmark';
  title: string;
  message: string;
  learnMore?: string;
  interactionCheck?: {
    question: string;
    options: string[];
    correctAnswer: number;
  };
  isTourStep?: boolean;
  stepNumber?: number;
  totalSteps?: number;
}

export interface MapViewState {
  center: [number, number];
  zoom: number;
  bounds: [[number, number], [number, number]];
  hoveredElement: SelectedElement | null;
}
