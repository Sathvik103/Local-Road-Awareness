import { useState, useCallback } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { MapContainer, SearchBar, FloatingControls, InfoPanel } from './components';
import type { SelectedElement, TourState } from './types';

/**
 * App
 *
 * Root layout – full-screen, map-first (80 %), right-side info panel (20 %).
 *
 * ┌──────────────────────────────────────────┬──────────────┐
 * │                                          │              │
 * │          Map  (80 %)                     │  InfoPanel   │
 * │                                          │  (20 %)      │
 * │   [SearchBar – absolute, top-centre]     │              │
 * │   [FloatingControls – absolute, BR]      │              │
 * │                                          │              │
 * └──────────────────────────────────────────┴──────────────┘
 *
 * On mobile (< 768 px) the panel collapses to a bottom sheet (Phase 8).
 */
function App() {
  // Leaflet map instance – populated once the map is ready
  const [map, setMap] = useState<LeafletMap | null>(null);

  // Selected element state (road, landmark, or junction)
  const [selectedElement, setSelectedElement] = useState<SelectedElement>({
    type: null,
    id: null,
    data: null,
  });

  // Tour state
  const [tourState, setTourState] = useState<TourState>({
    active: false,
    currentStep: 0,
    sequence: [],
    completed: false,
  });

  const handleMapReady = useCallback((leafletMap: LeafletMap) => {
    setMap(leafletMap);
  }, []);

  // Selection handlers
  const handleSelectElement = useCallback((element: SelectedElement) => {
    setSelectedElement(element);
  }, []);

  // Tour handlers
  const handleStartTour = useCallback(() => {
    // Sample tour sequence - will be replaced with actual data later
    const tourSequence = [
      {
        stepNumber: 1,
        elementType: 'landmark' as const,
        elementId: 'landmark_001',
        title: 'Miyapur Metro Station',
        message: 'Welcome! This is Miyapur Metro Station, the western gateway to the corridor. It connects thousands of commuters daily.',
        duration: 8000,
      },
      {
        stepNumber: 2,
        elementType: 'landmark' as const,
        elementId: 'landmark_003',
        title: 'Hitech City Metro Station',
        message: 'Hitech City Metro Station serves the IT corridor. Notice how it connects to major roads.',
        duration: 8000,
      },
      {
        stepNumber: 3,
        elementType: 'landmark' as const,
        elementId: 'landmark_004',
        title: 'Hitech City Business Park',
        message: 'This is the heart of Hyderabad\'s IT industry. Many tech companies are located here.',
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
      data: null, // Will be populated by MapContainer
    });
  }, []);

  const handleNextTourStep = useCallback(() => {
    setTourState((prev) => {
      if (!prev.active || prev.currentStep >= prev.sequence.length - 1) {
        // Tour complete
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

  return (
    <div className="w-full h-full flex overflow-hidden">
      {/* ── Map area (80 %) ─────────────────────────────────────── */}
      <div className="relative flex-1 min-w-0">
        {/* Leaflet map */}
        <MapContainer
          onReady={handleMapReady}
          selectedElement={selectedElement}
          onSelectElement={handleSelectElement}
          tourState={tourState}
        />

        {/* Search bar – floats above the map */}
        <SearchBar />

        {/* Floating map controls – receives map instance for zoom/reset */}
        <FloatingControls
          map={map}
          tourActive={tourState.active}
          onStartTour={handleStartTour}
          onExitTour={handleExitTour}
        />
      </div>

      {/* ── Info panel (20 %) ───────────────────────────────────── */}
      {/*
        Hidden on mobile; Phase 8 converts this to a draggable bottom sheet.
      */}
      <div className="hidden md:flex md:w-1/5 shrink-0">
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
