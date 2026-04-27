import { useState, useCallback, useEffect } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { MapContainer, SearchBar, FloatingControls, InfoPanel, BottomNavbar } from './components';
import type { SelectedElement, TourState } from './types';

function App() {
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [selectedElement, setSelectedElement] = useState<SelectedElement>({
    type: null,
    id: null,
    data: null,
  });
  const [hoveredElement, setHoveredElement] = useState<SelectedElement | null>(null);
  const [tourState, setTourState] = useState<TourState>({
    active: false,
    currentStep: 0,
    sequence: [],
    completed: false,
  });

  const handleMapReady = useCallback((leafletMap: LeafletMap) => {
    setMap(leafletMap);
  }, []);

  const handleSelectElement = useCallback((element: SelectedElement) => {
    setSelectedElement(element);
  }, []);

  const handleHoverElement = useCallback((element: SelectedElement | null) => {
    setHoveredElement(element);
  }, []);

  // Center map on landmark by ID
  const centerOnLandmark = useCallback((landmarkId: string) => {
    if (map && 'centerOnLandmark' in map) {
      (map as LeafletMap & { centerOnLandmark: (id: string) => void }).centerOnLandmark(landmarkId);
    }
  }, [map]);

  // Tour handlers - FIXED IMPLEMENTATION
  const handleStartTour = useCallback(() => {
    const tourSequence = [
      {
        stepNumber: 1,
        elementType: 'landmark' as const,
        elementId: 'landmark_001', // Miyapur Metro
        title: 'Miyapur Metro Station',
        message: 'Step 1: Starting at Miyapur Metro Station - the western terminal connecting to the city center. This is your gateway to the corridor.',
        duration: 8000,
      },
      {
        stepNumber: 2,
        elementType: 'landmark' as const,
        elementId: 'landmark_002', // KPHB
        title: 'KPHB Colony',
        message: 'Step 2: KPHB Colony - the heart of Kukatpally area. Notice how this central location connects to multiple directions.',
        duration: 8000,
      },
      {
        stepNumber: 3,
        elementType: 'landmark' as const,
        elementId: 'landmark_004', // Hitech City
        title: 'Hitech City',
        message: 'Step 3: Hitech City - the main IT hub south of Kukatpally. Major employment center with thousands of tech professionals.',
        duration: 8000,
      },
      {
        stepNumber: 4,
        elementType: 'landmark' as const,
        elementId: 'landmark_006', // DLF
        title: 'DLF Cyber City',
        message: 'Step 4: DLF Cyber City - popular food and dining destination in the tech corridor. Notice its connection to the IT areas.',
        duration: 8000,
      },
    ];

    setTourState({
      active: true,
      currentStep: 0,
      sequence: tourSequence,
      completed: false,
    });

    // Select and center on first tour element
    const firstStep = tourSequence[0];
    setSelectedElement({
      type: firstStep.elementType,
      id: firstStep.elementId,
      data: null,
    });

    // Center map on first landmark
    centerOnLandmark(firstStep.elementId);
  }, [centerOnLandmark]);

  const handleNextTourStep = useCallback(() => {
    setTourState((prev) => {
      if (!prev.active || prev.currentStep >= prev.sequence.length - 1) {
        // Tour complete
        setSelectedElement({ type: null, id: null, data: null });
        return { ...prev, active: false, completed: true };
      }

      const nextStep = prev.currentStep + 1;
      const nextTourElement = prev.sequence[nextStep];

      // Update selected element to next tour stop
      setSelectedElement({
        type: nextTourElement.elementType,
        id: nextTourElement.elementId,
        data: null,
      });

      // Center map on next landmark
      centerOnLandmark(nextTourElement.elementId);

      return { ...prev, currentStep: nextStep };
    });
  }, [centerOnLandmark]);

  const handleExitTour = useCallback(() => {
    setTourState({
      active: false,
      currentStep: 0,
      sequence: [],
      completed: false,
    });
    setSelectedElement({ type: null, id: null, data: null });
    
    // Return to Kukatpally center
    if (map) {
      map.flyTo([17.4948, 78.3996], 13, { duration: 1.2 });
    }
  }, [map]);

  // Bottom navbar handlers
  const handleExploreClick = useCallback(() => {
    setSelectedElement({ type: null, id: null, data: null });
    if (tourState.active) {
      handleExitTour();
    }
    // Center on Kukatpally (KPHB Colony)
    if (map) {
      map.flyTo([17.4948, 78.3996], 13, { duration: 1.2 });
    }
  }, [map, tourState.active, handleExitTour]);

  const handleGuidedClick = useCallback(() => {
    if (tourState.active) {
      handleExitTour();
    } else {
      handleStartTour();
    }
  }, [tourState.active, handleExitTour, handleStartTour]);

  const handleMyAreaClick = useCallback(() => {
    // Focus on KPHB Colony (center of Kukatpally)
    if (map) {
      map.flyTo([17.4948, 78.3996], 15, { duration: 1.2 });
    }
    setSelectedElement({
      type: 'landmark',
      id: 'landmark_002', // KPHB Colony
      data: null,
    });
  }, [map]);

  // Auto-select landmark data when tour step changes
  useEffect(() => {
    if (tourState.active && selectedElement.type === 'landmark' && selectedElement.id && !selectedElement.data) {
      // This will trigger the MapContainer to load the actual landmark data
      // The MapContainer will call handleSelectElement with the full data
    }
  }, [tourState.active, selectedElement]);

  return (
    <div className="w-full h-full flex overflow-hidden bg-gray-50">
      {/* Map area */}
      <div className="relative flex-1 min-w-0">
        <MapContainer
          onReady={handleMapReady}
          selectedElement={selectedElement}
          onSelectElement={handleSelectElement}
          tourState={tourState}
          hoveredElement={hoveredElement}
          onHoverElement={handleHoverElement}
        />

        {/* Search bar */}
        <SearchBar />

        {/* Floating controls */}
        <FloatingControls
          map={map}
          tourActive={tourState.active}
          onStartTour={handleStartTour}
          onExitTour={handleExitTour}
        />

        {/* Bottom navbar */}
        <BottomNavbar
          onExploreClick={handleExploreClick}
          onGuidedClick={handleGuidedClick}
          onMyAreaClick={handleMyAreaClick}
          tourActive={tourState.active}
        />
      </div>

      {/* Info panel */}
      <div className="hidden md:flex md:w-80 shrink-0">
        <InfoPanel
          selectedElement={selectedElement}
          tourState={tourState}
          onStartTour={handleStartTour}
          onNextTourStep={handleNextTourStep}
          onExitTour={handleExitTour}
        />
      </div>
    </div>
  );
}

export default App;