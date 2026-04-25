import type { Map as LeafletMap } from 'leaflet';

// ---------------------------------------------------------------------------
// ControlButton – reusable accessible button
// ---------------------------------------------------------------------------

interface ControlButtonProps {
  label: string;
  title: string;
  onClick?: () => void;
  active?: boolean;
  children: React.ReactNode;
}

const ControlButton: React.FC<ControlButtonProps> = ({
  label,
  title,
  onClick,
  active = false,
  children,
}) => (
  <button
    type="button"
    aria-label={label}
    title={title}
    onClick={onClick}
    className={`w-11 h-11 flex items-center justify-center border rounded-lg shadow-sm transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
      active
        ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    {children}
  </button>
);

// ---------------------------------------------------------------------------
// FloatingControls
// ---------------------------------------------------------------------------

interface FloatingControlsProps {
  /**
   * Leaflet map instance – passed down from App once the map is ready.
   * Zoom buttons are disabled until the map is available.
   */
  map?: LeafletMap | null;
  /** Whether tour mode is active */
  tourActive: boolean;
  /** Callback to start the tour */
  onStartTour: () => void;
  /** Callback to exit the tour */
  onExitTour: () => void;
}

/**
 * FloatingControls
 *
 * Vertical stack of map-control buttons positioned in the bottom-right corner.
 * Zoom in/out are wired to the Leaflet map instance when provided.
 * Reset, Legend, and Tour handlers will be wired in Phase 5.
 */
const FloatingControls: React.FC<FloatingControlsProps> = ({
  map,
  tourActive,
  onStartTour,
  onExitTour,
}) => {
  const handleZoomIn = () => map?.zoomIn();
  const handleZoomOut = () => map?.zoomOut();
  const handleReset = () => {
    map?.setView([17.45, 78.38], 13);
  };

  const handleTourClick = () => {
    if (tourActive) {
      onExitTour();
    } else {
      onStartTour();
    }
  };

  return (
    <div
      className="absolute bottom-14 right-3 z-[500] flex flex-col gap-2"
      role="group"
      aria-label="Map controls"
    >
      {/* Zoom In */}
      <ControlButton label="Zoom in" title="Zoom in" onClick={handleZoomIn}>
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </ControlButton>

      {/* Zoom Out */}
      <ControlButton label="Zoom out" title="Zoom out" onClick={handleZoomOut}>
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h16" />
        </svg>
      </ControlButton>

      {/* Reset View */}
      <ControlButton label="Reset map view" title="Reset view" onClick={handleReset}>
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 9V4.5M9 9H4.5M9 9 3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5 5.25 5.25" />
        </svg>
      </ControlButton>

      {/* Legend – wired in Phase 5 */}
      <ControlButton label="Show legend" title="Legend">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
        </svg>
      </ControlButton>

      {/* Guided Tour */}
      <ControlButton
        label={tourActive ? "Exit guided tour" : "Start guided tour"}
        title="Guided tour"
        onClick={handleTourClick}
        active={tourActive}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
        </svg>
      </ControlButton>
    </div>
  );
};

export default FloatingControls;
