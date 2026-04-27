import { useEffect, useRef, useCallback, useState } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer, useMap, Polyline, Marker, Popup } from 'react-leaflet';
import type { Map as LeafletMap } from 'leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { SelectedElement, TourState, Road, Landmark } from '../types';

// ---------------------------------------------------------------------------
// Fix Leaflet default marker icon issue
// ---------------------------------------------------------------------------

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

const INITIAL_CENTER: [number, number] = [17.4476, 78.3956];
const INITIAL_ZOOM = 14;

const CORRIDOR_BOUNDS: [[number, number], [number, number]] = [
  [17.42, 78.33],
  [17.50, 78.43],
];

const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

// ---------------------------------------------------------------------------
// Inner helper – exposes the Leaflet map instance to the parent via callback
// ---------------------------------------------------------------------------

interface MapReadyProps {
  onReady?: (map: LeafletMap) => void;
}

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
  onReady?: (map: LeafletMap) => void;
  selectedElement: SelectedElement;
  onSelectElement: (element: SelectedElement) => void;
  tourState?: TourState;
}

const MapContainer: React.FC<MapContainerProps> = ({
  onReady,
  selectedElement,
  onSelectElement,
}) => {
  const [roads, setRoads] = useState<Road[]>([]);
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef<LeafletMap | null>(null);

  // Load data from JSON files
  useEffect(() => {
    const loadData = async () => {
      try {
        const [roadsRes, landmarksRes] = await Promise.all([
          fetch('/data/roads.json'),
          fetch('/data/landmarks.json'),
        ]);

        const roadsData = await roadsRes.json();
        const landmarksData = await landmarksRes.json();

        setRoads(roadsData);
        setLandmarks(landmarksData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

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

    // Smooth zoom and center
    if (mapRef.current) {
      const [lng, lat] = landmark.coordinates.coordinates;
      mapRef.current.flyTo([lat, lng], 15, { duration: 1 });
    }
  }, [onSelectElement]);

  // Handle road click
  const handleRoadClick = useCallback((road: Road) => {
    onSelectElement({
      type: 'road',
      id: road.id,
      data: road,
    });

    // Center on road midpoint
    if (mapRef.current && road.coordinates.coordinates.length > 0) {
      const coords = road.coordinates.coordinates;
      const midpoint = coords[Math.floor(coords.length / 2)];
      mapRef.current.flyTo([midpoint[1], midpoint[0]], 14, { duration: 1 });
    }
  }, [onSelectElement]);

  // Get road color based on type and selection
  const getRoadColor = useCallback((road: Road, isSelected: boolean) => {
    if (isSelected) return '#dc2626';
    switch (road.type) {
      case 'major': return '#3b82f6';
      case 'secondary': return '#6b7280';
      case 'connector': return '#9ca3af';
      default: return '#3b82f6';
    }
  }, []);

  const handleMapReady = useCallback((map: LeafletMap) => {
    mapRef.current = map;
    if (onReady) onReady(map);
  }, [onReady]);

  if (loading) {
    return (
      <LeafletMapContainer
        center={INITIAL_CENTER}
        zoom={INITIAL_ZOOM}
        minZoom={11}
        maxZoom={18}
        maxBounds={CORRIDOR_BOUNDS}
        maxBoundsViscosity={1.0}
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-[1000]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-700">Loading map data...</p>
          </div>
        </div>
      </LeafletMapContainer>
    );
  }

  return (
    <LeafletMapContainer
      center={INITIAL_CENTER}
      zoom={INITIAL_ZOOM}
      minZoom={11}
      maxZoom={18}
      maxBounds={CORRIDOR_BOUNDS}
      maxBoundsViscosity={1.0}
      className="w-full h-full"
      aria-label="Interactive map of the Hyderabad corridor"
      zoomControl={false}
    >
      <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />

      {/* Roads layer */}
      {roads.map((road) => {
        const isSelected = selectedElement.type === 'road' && selectedElement.id === road.id;
        return (
          <Polyline
            key={road.id}
            positions={road.coordinates.coordinates.map(([lng, lat]) => [lat, lng])}
            pathOptions={{
              color: getRoadColor(road, isSelected),
              weight: isSelected ? 6 : 4,
              opacity: isSelected ? 1 : 0.7,
            }}
            eventHandlers={{
              click: () => handleRoadClick(road),
            }}
          />
        );
      })}

      {/* Landmarks layer */}
      {landmarks.map((landmark) => {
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
              <div className="text-sm font-medium">
                <strong>{landmark.name}</strong>
                <br />
                <span className="text-gray-600 text-xs">{landmark.description}</span>
              </div>
            </Popup>
          </Marker>
        );
      })}

      <MapReadyEmitter onReady={handleMapReady} />
    </LeafletMapContainer>
  );
};

export default MapContainer;
