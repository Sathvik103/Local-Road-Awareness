import type { SelectedElement, TourState, Road, Landmark } from '../types';

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

const getLandmarkTypeLabel = (type: string): string => {
  switch (type) {
    case 'transit': return 'Transit Hub';
    case 'commercial': return 'Commercial';
    case 'institutional': return 'Institutional';
    case 'geographic': return 'Geographic';
    default: return 'Landmark';
  }
};

const getRoadTypeLabel = (type: string): string => {
  switch (type) {
    case 'major': return 'Major Road';
    case 'secondary': return 'Secondary Road';
    case 'connector': return 'Connector Road';
    default: return 'Road';
  }
};

// ---------------------------------------------------------------------------
// InfoPanel component
// ---------------------------------------------------------------------------

interface InfoPanelProps {
  selectedElement: SelectedElement;
  tourState: TourState;
  onStartTour: () => void;
  onNextTourStep: () => void;
  onExitTour: () => void;
}

/**
 * InfoPanel
 *
 * Right-side panel (20% of viewport on desktop).
 * Shows element details when selected, onboarding message when nothing selected.
 */
const InfoPanel: React.FC<InfoPanelProps> = ({
  selectedElement,
  tourState,
  onStartTour,
  onNextTourStep,
  onExitTour,
}) => {
  // Render selected element details
  if (selectedElement.type && selectedElement.data) {
    const isTourActive = tourState.active;
    const currentTourStep = isTourActive ? tourState.sequence[tourState.currentStep] : null;

    // Render landmark details
    if (selectedElement.type === 'landmark') {
      const landmark = selectedElement.data as Landmark;
      return (
        <aside
          className="w-full h-full bg-white border-l border-gray-200 flex flex-col overflow-hidden"
          role="complementary"
          aria-label="Information panel"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-600 uppercase tracking-wide">
                {getLandmarkTypeLabel(landmark.type)}
              </span>
              {isTourActive && currentTourStep && (
                <span className="text-xs text-gray-500">
                  Step {currentTourStep.stepNumber} of {tourState.sequence.length}
                </span>
              )}
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mt-1">
              {landmark.name}
            </h2>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
            {/* Tour message (if active) */}
            {isTourActive && currentTourStep && (
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <p className="text-sm text-blue-800 leading-relaxed">
                  {currentTourStep.message}
                </p>
              </div>
            )}

            {/* Description */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                About
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                {landmark.description}
              </p>
            </div>

            {/* Connected Roads */}
            {landmark.connected_roads.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Connected Roads
                </h3>
                <div className="flex flex-wrap gap-2">
                  {landmark.connected_roads.map((roadId) => (
                    <span
                      key={roadId}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
                    >
                      {roadId.replace('road_', '').replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tour navigation */}
            {isTourActive && (
              <div className="mt-auto pt-4 border-t border-gray-100">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onExitTour}
                    className="flex-1 py-2 px-4 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                  >
                    Exit Tour
                  </button>
                  <button
                    type="button"
                    onClick={onNextTourStep}
                    className="flex-1 py-2 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    {tourState.currentStep < tourState.sequence.length - 1 ? 'Next' : 'Finish'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      );
    }

    // Render road details
    if (selectedElement.type === 'road') {
      const road = selectedElement.data as Road;
      return (
        <aside
          className="w-full h-full bg-white border-l border-gray-200 flex flex-col overflow-hidden"
          role="complementary"
          aria-label="Information panel"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100 shrink-0">
            <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">
              {getRoadTypeLabel(road.type)}
            </span>
            <h2 className="text-lg font-semibold text-gray-900 mt-1">
              {road.name}
            </h2>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
            {/* Directional Flow */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Direction
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">{road.directional_flow.from}</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
                <span className="text-sm text-gray-700">{road.directional_flow.to}</span>
              </div>
              <span className={`inline-block mt-2 px-2 py-0.5 text-xs rounded ${
                road.directional_flow.type === 'one-way'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-green-100 text-green-700'
              }`}>
                {road.directional_flow.type === 'one-way' ? 'One-way' : 'Bidirectional'}
              </span>
            </div>

            {/* Learning Note */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Learning Note
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                {road.learning_note}
              </p>
            </div>

            {/* Connected Landmarks */}
            {road.connected_landmarks.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Nearby Landmarks
                </h3>
                <div className="flex flex-wrap gap-2">
                  {road.connected_landmarks.map((landmarkId) => (
                    <span
                      key={landmarkId}
                      className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs rounded-md"
                    >
                      {landmarkId.replace('landmark_', '').replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Connected Roads */}
            {road.connected_roads.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Connected Roads
                </h3>
                <div className="flex flex-wrap gap-2">
                  {road.connected_roads.map((roadId) => (
                    <span
                      key={roadId}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
                    >
                      {roadId.replace('road_', '').replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      );
    }
  }

  // Default state – onboarding message
  return (
    <aside
      className="w-full h-full bg-white border-l border-gray-200 flex flex-col overflow-hidden"
      role="complementary"
      aria-label="Information panel"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 shrink-0">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Details
        </h2>
      </div>

      {/* Default / empty state */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4">
        <div className="text-center">
          {/* Map pin icon */}
          <svg
            className="mx-auto w-10 h-10 text-gray-300 mb-3"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
            />
          </svg>

          <h3 className="text-base font-semibold text-gray-800 mb-1">
            Getting Started
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            Click on any road or landmark on the map to explore and learn about
            the Hyderabad corridor's connectivity.
          </p>
        </div>

        <div className="border-t border-gray-100 pt-4">
          <p className="text-xs text-gray-400 leading-relaxed">
            Use the search bar to find specific roads or landmarks quickly.
            Start the guided tour to follow a structured learning sequence.
          </p>
        </div>

        {/* Guided tour CTA */}
        <button
          type="button"
          onClick={onStartTour}
          className="mt-auto w-full py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 transition-colors"
          aria-label="Start guided tour"
        >
          Start Guided Tour
        </button>
      </div>
    </aside>
  );
};

export default InfoPanel;
