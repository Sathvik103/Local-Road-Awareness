import { useState, useCallback } from 'react';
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

  // Tour handlers
  const handleStartTour = useCallback(() => {
    const tourSequence = [
      {
        stepNumber: 1,
        elementType: 'landmark' as const,
        elementId: 'landmark_002',
        title: 'Kukatpally Hub',
        message: 'Welcome to Kukatpally! This is the central hub connecting multiple areas. Notice how roads branch out from here.',
        duration: 8000,
      },
      {
        stepNumber: 2,
        elementType: 'road' as const,
        elementId: 'road_001',
        title: 'Mumbai Highway (NH65)',
        message: 'This is the main highway - the primary route connecting western suburbs to the city. See how thick and prominent it appears?',
        duration: 8000,
      },
      {
        stepNumber: 3,
        elementType: 'landmark' as const,
        elementId: 'landmark_005',
        title: 'Hitech City Metro',
        message: 'The IT corridor begins here. This metro station serves thousands of tech professionals daily.',
        duration: 8000,
      },
      {
        stepNumber: 4,
        elementType: 'landmark' as const,
        elementId: 'landmark_006',
        title: 'DLF Cyber City',
        message: 'Major employment center with multinational companies. Notice its connection to the metro and main roads.',
        duration: 8000,
      },
    ];

    setTourState({
      active: true,
      currentStep: 0,
      sequence: tourSequence,
      completed: false,
    });

    // Select the first tour element
    const firstStep = tourSequence[0];
    setSelectedElement({
      type: firstStep.elementType,
      id: firstStep.elementId,
      data: null,
    });

    // Center map on Kukatpally for tour start
    if (map) {
      map.flyTo([17.4840, 78.4138], 14, { duration: 1.5 });
    }
  }, [map]);

  const handleNextTourStep = useCallback(() => {
    setTourState((prev) => {
      if (!prev.active || prev.currentStep >= prev.sequence.length - 1) {
        // Tour complete
        setSelectedElement({ type: null, id: null, data: null });
        return { ...prev, active: false, completed: true };
      }

      const nextStep = prev.currentStep + 1;
      const nextTourElement = prev.sequence[nextStep];

      setSelectedElement({
        type: nextTourElement.elementType,
        id: nextTourElement.elementId,
        data: null,
      });

      return { ...prev, currentStep: nextStep };
    });
  }, []);

  const handleExitTour = useCallback(() => {
    setTourState({
      active: false,
      currentStep: 0,
      sequence: [],
      completed: false,
    });
    setSelectedElement({ type: null, id: null, data: null });
  }, []);

  // Bottom navbar handlers
  const handleExploreClick = useCallback(() => {
    setSelectedElement({ type: null, id: null, data: null });
    if (tourState.active) {
      handleExitTour();
    }
    // Center on Kukatpally
    if (map) {
      map.flyTo([17.4840, 78.4138], 13, { duration: 1.2 });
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
    // Focus on Kukatpally area
    if (map) {
      map.flyTo([17.4840, 78.4138], 15, { duration: 1.2 });
    }
    setSelectedElement({
      type: 'landmark',
      id: 'landmark_002',
      data: null,
    });
  }, [map]);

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