import { useEffect, useRef, useCallback } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer, useMap, Polyline, Marker, Popup } from 'react-leaflet';
import type { Map as LeafletMap } from 'leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { SelectedElement, TourState, Road, Landmark } from '../types';

// ---------------------------------------------------------------------------
// Fix Leaflet default marker icon issue
// ---------------------------------------------------------------------------

// Create custom marker icons
const createMarkerIcon = (color: string = '#3b82f6') => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32" height="32">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'custom-marker-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const DEFAULT_MARKER_ICON = createMarkerIcon('#3b82f6');
const SELECTED_MARKER_ICON = createMarkerIcon('#dc2626');
const TRANSIT_ICON = createMarkerIcon('#059669');
const COMMERCIAL_ICON = createMarkerIcon('#7c3aed');
const INSTITUTIONAL_ICON = createMarkerIcon('#ea580c');

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Initial centre of the Hyderabad corridor (Miyapur ↔ Hitech City midpoint) */
const INITIAL_CENTER: [number, number] = [17.45, 78.38];

/** Zoom level that shows the full corridor comfortably */
const INITIAL_ZOOM = 13;

/**
 * Bounds that restrict panning to the corridor.
 * [[south, west], [north, east]]
 */
const CORRIDOR_BOUNDS: [[number, number], [number, number]] = [
  [17.35, 78.28], // SW – just west of Miyapur
  [17.50, 78.46], // NE – just east of Hitech City
];

/** OpenStreetMap tile URL – no API key required */
const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

/** OSM attribution (required by the tile licence) */
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

// ---------------------------------------------------------------------------
// Sample data (will be loaded from JSON in production)
// ---------------------------------------------------------------------------

const SAMPLE_ROADS: Road[] = [
  {
    id: 'road_001',
    name: 'Miyapur Main Road',
    type: 'major',
    directional_flow: { from: 'Miyapur', to: 'Kukatpalli', type: 'bidirectional' },
    connected_landmarks: ['landmark_001'],
    connected_roads: ['road_002', 'road_003'],
    learning_note: 'Primary arterial road connecting Miyapur to Kukatpalli, major commercial corridor',
    coordinates: { type: 'LineString', coordinates: [[78.35, 17.42], [78.36, 17.41], [78.37, 17.40]] },
  },
  {
    id: 'road_002',
    name: 'Kukatpalli Connector',
    type: 'secondary',
    directional_flow: { from: 'Kukatpalli', to: 'Hitech City', type: 'bidirectional' },
    connected_landmarks: ['landmark_002'],
    connected_roads: ['road_001', 'road_004'],
    learning_note: 'Secondary road connecting Kukatpalli to Hitech City',
    coordinates: { type: 'LineString', coordinates: [[78.37, 17.40], [78.38, 17.39], [78.39, 17.38]] },
  },
  {
    id: 'road_003',
    name: 'Miyapur Bypass',
    type: 'connector',
    directional_flow: { from: 'Miyapur', to: 'Hitech City', type: 'one-way' },
    connected_landmarks: [],
    connected_roads: ['road_001', 'road_005'],
    learning_note: 'One-way connector bypassing central Miyapur',
    coordinates: { type: 'LineString', coordinates: [[78.35, 17.42], [78.36, 17.39], [78.38, 17.37]] },
  },
  {
    id: 'road_004',
    name: 'Hitech City Main Road',
    type: 'major',
    directional_flow: { from: 'Hitech City', to: 'Madhapur', type: 'bidirectional' },
    connected_landmarks: ['landmark_003', 'landmark_004'],
    connected_roads: ['road_002', 'road_006'],
    learning_note: 'Major road through Hitech City IT corridor',
    coordinates: { type: 'LineString', coordinates: [[78.39, 17.38], [78.40, 17.37], [78.41, 17.36]] },
  },
  {
    id: 'road_005',
    name: 'Hitech City Connector',
    type: 'secondary',
    directional_flow: { from: 'Hitech City', to: 'Kukatpalli', type: 'bidirectional' },
    connected_landmarks: ['landmark_005'],
    connected_roads: ['road_003', 'road_004'],
    learning_note: 'Secondary connector between Hitech City and Kukatpalli',
    coordinates: { type: 'LineString', coordinates: [[78.38, 17.37], [78.39, 17.38], [78.38, 17.39]] },
  },
  {
    id: 'road_006',
    name: 'Madhapur Link Road',
    type: 'secondary',
    directional_flow: { from: 'Madhapur', to: 'Hitech City', type: 'one-way' },
    connected_landmarks: ['landmark_006'],
    connected_roads: ['road_004'],
    learning_note: 'One-way link road from Madhapur to Hitech City',
    coordinates: { type: 'LineString', coordinates: [[78.41, 17.36], [78.42, 17.35], [78.43, 17.34]] },
  },
  {
    id: 'road_007',
    name: 'Kukatpalli Main Road',
    type: 'major',
    directional_flow: { from: 'Kukatpalli', to: 'Miyapur', type: 'bidirectional' },
    connected_landmarks: ['landmark_007'],
    connected_roads: ['road_001', 'road_002'],
    learning_note: 'Major arterial road in Kukatpalli area',
    coordinates: { type: 'LineString', coordinates: [[78.37, 17.40], [78.36, 17.41], [78.35, 17.42]] },
  },
  {
    id: 'road_008',
    name: 'Madhapur Main Road',
    type: 'major',
    directional_flow: { from: 'Madhapur', to: 'Hitech City', type: 'bidirectional' },
    connected_landmarks: ['landmark_008'],
    connected_roads: ['road_004', 'road_006'],
    learning_note: 'Primary road through Madhapur commercial area',
    coordinates: { type: 'LineString', coordinates: [[78.43, 17.34], [78.42, 17.35], [78.41, 17.36]] },
  },
  {
    id: 'road_009',
    name: 'Corridor Ring Road',
    type: 'secondary',
    directional_flow: { from: 'Miyapur', to: 'Madhapur', type: 'bidirectional' },
    connected_landmarks: [],
    connected_roads: ['road_001', 'road_004', 'road_008'],
    learning_note: 'Ring road connecting all major areas of the corridor',
    coordinates: { type: 'LineString', coordinates: [[78.35, 17.42], [78.38, 17.40], [78.41, 17.36], [78.43, 17.34]] },
  },
  {
    id: 'road_010',
    name: 'Hitech City Bypass',
    type: 'connector',
    directional_flow: { from: 'Kukatpalli', to: 'Madhapur', type: 'one-way' },
    connected_landmarks: [],
    connected_roads: ['road_002', 'road_008'],
    learning_note: 'One-way bypass around Hitech City center',
    coordinates: { type: 'LineString', coordinates: [[78.37, 17.40], [78.40, 17.37], [78.43, 17.34]] },
  },
];

const SAMPLE_LANDMARKS: Landmark[] = [
  { id: 'landmark_001', name: 'Miyapur Metro Station', type: 'transit', coordinates: { type: 'Point', coordinates: [78.35, 17.42] }, connected_roads: ['road_001'], description: 'Major metro transit hub in Miyapur area' },
  { id: 'landmark_002', name: 'Kukatpalli Commercial Hub', type: 'commercial', coordinates: { type: 'Point', coordinates: [78.37, 17.40] }, connected_roads: ['road_002'], description: 'Shopping and commercial center in Kukatpalli' },
  { id: 'landmark_003', name: 'Hitech City Metro Station', type: 'transit', coordinates: { type: 'Point', coordinates: [78.39, 17.38] }, connected_roads: ['road_004'], description: 'Major transit hub serving Hitech City IT corridor' },
  { id: 'landmark_004', name: 'Hitech City Business Park', type: 'commercial', coordinates: { type: 'Point', coordinates: [78.40, 17.37] }, connected_roads: ['road_004'], description: 'Large IT business park and commercial complex' },
  { id: 'landmark_005', name: 'Hitech City Government Office', type: 'institutional', coordinates: { type: 'Point', coordinates: [78.38, 17.37] }, connected_roads: ['road_005'], description: 'Government administrative office building' },
  { id: 'landmark_006', name: 'Madhapur Metro Station', type: 'transit', coordinates: { type: 'Point', coordinates: [78.42, 17.35] }, connected_roads: ['road_006'], description: 'Metro station serving Madhapur area' },
  { id: 'landmark_007', name: 'Kukatpalli Government School', type: 'institutional', coordinates: { type: 'Point', coordinates: [78.37, 17.40] }, connected_roads: ['road_007'], description: 'Educational institution in Kukatpalli' },
  { id: 'landmark_008', name: 'Madhapur Commercial Center', type: 'commercial', coordinates: { type: 'Point', coordinates: [78.43, 17.34] }, connected_roads: ['road_008'], description: 'Shopping and commercial center in Madhapur' },
];

// ---------------------------------------------------------------------------
// Inner helper – exposes the Leaflet map instance to the parent via callback
// ---------------------------------------------------------------------------

interface MapReadyProps {
  onReady?: (map: LeafletMap) => void;
}

/** Rendered inside the MapContainer so it has access to the Leaflet context */
const MapReadyEmitter: React.FC<MapReadyProps> = ({ onReady }) => {
  const map = useMap();
  const calledRef = useRef(false);

  useEffect(() => {
    if (calledRef.current || !onReady) return;
    calledRef.current = true;
    onReady(map);
  }, [map, onReady]);

  return null;
};

// ---------------------------------------------------------------------------
// MapContainer component
// ---------------------------------------------------------------------------

interface MapContainerProps {
  /** Called once after the Leaflet map is ready – use to add layers later */
  onReady?: (map: LeafletMap) => void;
  /** Currently selected element */
  selectedElement: SelectedElement;
  /** Callback when an element is selected */
  onSelectElement: (element: SelectedElement) => void;
  /** Tour state for highlighting tour elements - reserved for future use */
  tourState?: TourState;
}

/**
 * MapContainer
 *
 * Renders a Leaflet map centred on the Hyderabad corridor using
 * OpenStreetMap tiles. No API key required.
 *
 * Panning is restricted to the corridor bounds.
 * Exposes an `onReady` callback for future layer additions (Phase 3+).
 */
const MapContainer: React.FC<MapContainerProps> = ({
  onReady,
  selectedElement,
  onSelectElement,
  // tourState - reserved for future tour highlighting
}) => {
  // Get marker icon based on landmark type
  const getMarkerIcon = useCallback((landmark: Landmark, isSelected: boolean) => {
    if (isSelected) return SELECTED_MARKER_ICON;
    switch (landmark.type) {
      case 'transit': return TRANSIT_ICON;
      case 'commercial': return COMMERCIAL_ICON;
      case 'institutional': return INSTITUTIONAL_ICON;
      default: return DEFAULT_MARKER_ICON;
    }
  }, []);

  // Handle landmark click
  const handleLandmarkClick = useCallback((landmark: Landmark) => {
    onSelectElement({
      type: 'landmark',
      id: landmark.id,
      data: landmark,
    });
  }, [onSelectElement]);

  // Handle road click
  const handleRoadClick = useCallback((road: Road) => {
    onSelectElement({
      type: 'road',
      id: road.id,
      data: road,
    });
  }, [onSelectElement]);

  // Get road color based on type and selection
  const getRoadColor = useCallback((road: Road, isSelected: boolean) => {
    if (isSelected) return '#dc2626'; // red for selected
    switch (road.type) {
      case 'major': return '#3b82f6'; // blue
      case 'secondary': return '#6b7280'; // gray
      case 'connector': return '#9ca3af'; // light gray
      default: return '#3b82f6';
    }
  }, []);

  return (
    <LeafletMapContainer
      center={INITIAL_CENTER}
      zoom={INITIAL_ZOOM}
      minZoom={11}
      maxZoom={18}
      maxBounds={CORRIDOR_BOUNDS}
      maxBoundsViscosity={1.0}   // hard boundary – map snaps back if dragged outside
      className="w-full h-full"
      aria-label="Interactive map of the Hyderabad corridor"
      // Disable the default zoom control – FloatingControls provides its own
      zoomControl={false}
    >
      {/* OpenStreetMap base tiles */}
      <TileLayer
        url={OSM_TILE_URL}
        attribution={OSM_ATTRIBUTION}
      />

      {/* Roads layer */}
      {SAMPLE_ROADS.map((road) => {
        const isSelected = selectedElement.type === 'road' && selectedElement.id === road.id;
        return (
          <Polyline
            key={road.id}
            positions={road.coordinates.coordinates.map(([lng, lat]) => [lat, lng])}
            pathOptions={{
              color: getRoadColor(road, isSelected),
              weight: isSelected ? 6 : 4,
              opacity: isSelected ? 1 : 0.8,
            }}
            eventHandlers={{
              click: () => handleRoadClick(road),
            }}
          />
        );
      })}

      {/* Landmarks layer */}
      {SAMPLE_LANDMARKS.map((landmark) => {
        const isSelected = selectedElement.type === 'landmark' && selectedElement.id === landmark.id;
        const [lng, lat] = landmark.coordinates.coordinates;
        return (
          <Marker
            key={landmark.id}
            position={[lat, lng]}
            icon={getMarkerIcon(landmark, isSelected)}
            eventHandlers={{
              click: () => handleLandmarkClick(landmark),
            }}
          >
            <Popup>
              <div className="text-sm">
                <strong>{landmark.name}</strong>
                <br />
                <span className="text-gray-600">{landmark.description}</span>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Emit the map instance once it's ready */}
      <MapReadyEmitter onReady={onReady} />
    </LeafletMapContainer>
  );
};

export default MapContainer;
