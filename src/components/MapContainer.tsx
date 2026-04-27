import { useEffect, useRef, useCallback, useState } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer, useMap, Polyline, Marker } from 'react-leaflet';
import type { Map as LeafletMap } from 'leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { SelectedElement, TourState, Road, Landmark } from '../types';

// ---------------------------------------------------------------------------
// Enhanced marker icons with shadows and better design
// ---------------------------------------------------------------------------

const createMarkerIcon = (color: string = '#3b82f6', size: number = 36, shadow: boolean = true) => {
  const shadowStyle = shadow ? 'filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));' : '';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="${size}" height="${size}" style="${shadowStyle}">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'custom-marker-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

// Enhanced marker icons by type - larger and more distinct
const TRANSIT_ICON = createMarkerIcon('#059669', 40, true);      // Green - larger for transit
const RESIDENTIAL_ICON = createMarkerIcon('#7c3aed', 36, true);  // Purple
const INSTITUTION_ICON = createMarkerIcon('#ea580c', 36, true);  // Orange
const BUSINESS_ICON = createMarkerIcon('#1e40af', 38, true);     // Blue - larger for business
const AREA_ICON = createMarkerIcon('#6b7280', 34, true);         // Gray
const FOOD_ICON = createMarkerIcon('#dc2626', 34, true);         // Red
const SELECTED_MARKER_ICON = createMarkerIcon('#dc2626', 44, true); // Red - largest for selection

// ---------------------------------------------------------------------------
// Constants - Center on Kukatpally area
// ---------------------------------------------------------------------------

const KUKATPALLY_CENTER: [number, number] = [17.4948, 78.3996]; // KPHB Colony coordinates
const INITIAL_ZOOM = 13;

const CORRIDOR_BOUNDS: [[number, number], [number, number]] = [
  [17.43, 78.35],
  [17.51, 78.41],
];

const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

// ---------------------------------------------------------------------------
// Map ready helper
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
  hoveredElement?: SelectedElement | null;
  onHoverElement?: (element: SelectedElement | null) => void;
}

const MapContainer: React.FC<MapContainerProps> = ({
  onReady,
  selectedElement,
  onSelectElement,
  hoveredElement,
  onHoverElement,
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
  const getMarkerIcon = useCallback((landmark: Landmark, isSelected: boolean, isHovered: boolean) => {
    if (isSelected) return SELECTED_MARKER_ICON;
    
    const baseIcon = (() => {
      switch (landmark.type) {
        case 'transit': return TRANSIT_ICON;
        case 'residential': return RESIDENTIAL_ICON;
        case 'institution': return INSTITUTION_ICON;
        case 'business': return BUSINESS_ICON;
        case 'area': return AREA_ICON;
        case 'food': return FOOD_ICON;
        default: return BUSINESS_ICON;
      }
    })();

    // Return slightly larger icon on hover
    if (isHovered) {
      const colorMap = {
        transit: '#059669',
        residential: '#7c3aed',
        institution: '#ea580c',
        business: '#1e40af',
        area: '#6b7280',
        food: '#dc2626',
      };
      const color = colorMap[landmark.type] || '#1e40af';
      return createMarkerIcon(color, 42, true);
    }

    return baseIcon;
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
      mapRef.current.flyTo([lat, lng], 15, { duration: 1.2 });
    }
  }, [onSelectElement]);

  // Handle landmark hover
  const handleLandmarkHover = useCallback((landmark: Landmark | null) => {
    if (onHoverElement) {
      onHoverElement(landmark ? {
        type: 'landmark',
        id: landmark.id,
        data: landmark,
      } : null);
    }
  }, [onHoverElement]);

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
      mapRef.current.flyTo([midpoint[1], midpoint[0]], 14, { duration: 1.2 });
    }
  }, [onSelectElement]);

  // Handle road hover
  const handleRoadHover = useCallback((road: Road | null) => {
    if (onHoverElement) {
      onHoverElement(road ? {
        type: 'road',
        id: road.id,
        data: road,
      } : null);
    }
  }, [onHoverElement]);

  // Enhanced road styling with better visual hierarchy
  const getRoadStyle = useCallback((road: Road, isSelected: boolean, isHovered: boolean) => {
    const baseStyles = {
      primary: { 
        color: '#1e40af', 
        weight: 8, 
        opacity: 0.9,
        dashArray: undefined as string | undefined
      },
      secondary: { 
        color: '#4b5563', 
        weight: 5, 
        opacity: 0.8,
        dashArray: undefined as string | undefined
      },
      local: { 
        color: '#9ca3af', 
        weight: 3, 
        opacity: 0.6,
        dashArray: '5, 5' as string | undefined
      },
    };

    const style = baseStyles[road.type] || baseStyles.primary;

    if (isSelected) {
      return {
        ...style,
        color: '#dc2626',
        weight: style.weight + 3,
        opacity: 1,
        dashArray: undefined,
      };
    }

    if (isHovered) {
      return {
        ...style,
        weight: style.weight + 2,
        opacity: Math.min(style.opacity + 0.2, 1),
      };
    }

    return style;
  }, []);

  const handleMapReady = useCallback((map: LeafletMap) => {
    mapRef.current = map;
    if (onReady) onReady(map);
  }, [onReady]);

  // Center map on specific landmark (for tour)
  const centerOnLandmark = useCallback((landmarkId: string) => {
    const landmark = landmarks.find(l => l.id === landmarkId);
    if (landmark && mapRef.current) {
      const [lng, lat] = landmark.coordinates.coordinates;
      mapRef.current.flyTo([lat, lng], 15, { duration: 1.2 });
    }
  }, [landmarks]);

  // Expose centerOnLandmark method
  useEffect(() => {
    if (mapRef.current) {
      (mapRef.current as LeafletMap & { centerOnLandmark: (id: string) => void }).centerOnLandmark = centerOnLandmark;
    }
  }, [centerOnLandmark]);

  if (loading) {
    return (
      <LeafletMapContainer
        center={KUKATPALLY_CENTER}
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
            <p className="text-gray-700 font-medium">Loading Kukatpally corridor...</p>
          </div>
        </div>
      </LeafletMapContainer>
    );
  }

  return (
    <LeafletMapContainer
      center={KUKATPALLY_CENTER}
      zoom={INITIAL_ZOOM}
      minZoom={11}
      maxZoom={18}
      maxBounds={CORRIDOR_BOUNDS}
      maxBoundsViscosity={1.0}
      className="w-full h-full"
      aria-label="Interactive map of Kukatpally corridor"
      zoomControl={false}
    >
      <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />

      {/* Roads layer - render in order of importance (local first, primary last for proper layering) */}
      {roads
        .sort((a, b) => {
          const order = { local: 0, secondary: 1, primary: 2 };
          return order[a.type] - order[b.type];
        })
        .map((road) => {
          const isSelected = selectedElement.type === 'road' && selectedElement.id === road.id;
          const isHovered = hoveredElement?.type === 'road' && hoveredElement.id === road.id;
          const style = getRoadStyle(road, isSelected, isHovered);

          return (
            <Polyline
              key={road.id}
              positions={road.coordinates.coordinates.map(([lng, lat]) => [lat, lng])}
              pathOptions={style}
              eventHandlers={{
                click: () => handleRoadClick(road),
                mouseover: () => handleRoadHover(road),
                mouseout: () => handleRoadHover(null),
              }}
            />
          );
        })}

      {/* Landmarks layer */}
      {landmarks.map((landmark) => {
        const isSelected = selectedElement.type === 'landmark' && selectedElement.id === landmark.id;
        const isHovered = hoveredElement?.type === 'landmark' && hoveredElement.id === landmark.id;
        const [lng, lat] = landmark.coordinates.coordinates;
        
        return (
          <Marker
            key={landmark.id}
            position={[lat, lng]}
            icon={getMarkerIcon(landmark, isSelected, isHovered)}
            eventHandlers={{
              click: () => handleLandmarkClick(landmark),
              mouseover: () => handleLandmarkHover(landmark),
              mouseout: () => handleLandmarkHover(null),
            }}
          />
        );
      })}

      <MapReadyEmitter onReady={handleMapReady} />
    </LeafletMapContainer>
  );
};

export default MapContainer;