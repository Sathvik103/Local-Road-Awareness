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

const getLandmarkTypeColor = (type: string): string => {
  switch (type) {
    case 'transit': return 'bg-emerald-100 text-emerald-700';
    case 'commercial': return 'bg-purple-100 text-purple-700';
    case 'institutional': return 'bg-orange-100 text-orange-700';
    default: return 'bg-blue-100 text-blue-700';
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

const getRoadTypeColor = (type: string): string => {
  switch (type) {
    case 'major': return 'bg-blue-100 text-blue-700';
    case 'secondary': return 'bg-gray-100 text-gray-700';
    case 'connector': return 'bg-slate-100 text-slate-700';
    default: return 'bg-blue-100 text-blue-700';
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

const InfoPanel: React.FC<InfoPanelProps> = ({
  selectedElement,
  tourState,
  onStartTour,
  onNextTourStep,
  onExitTour,
}) => {
  // Render selected landmark details
  if (selectedElement.type === 'landmark' && selectedElement.data) {
    const landmark = selectedElement.data as Landmark;
    const isTourActive = tourState.active;
    const currentTourStep = isTourActive ? tourState.sequence[tourState.currentStep] : null;

    return (
      <aside
        className="w-full h-full bg-white border-l border-gray-200 flex flex-col overflow-hidden"
        role="complementary"
        aria-label="Information panel"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-100 shrink-0 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between mb-2">
            <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full ${getLandmarkTypeColor(landmark.type)}`}>
              {getLandmarkTypeLabel(landmark.type)}
            </span>
            {isTourActive && currentTourStep && (
              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                Step {currentTourStep.stepNumber} of {tourState.sequence.length}
              </span>
            )}
          </div>
          <h2 className="text-lg font-bold text-gray-900">
            {landmark.name}
          </h2>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
          {/* Tour message */}
          {isTourActive && currentTourStep && (
            <div className="bg-blue-50 border-l-4 border-blue-500 rounded p-3">
              <p className="text-sm text-blue-900 font-medium leading-relaxed">
                {currentTourStep.message}
              </p>
            </div>
          )}

          {/* Description */}
          <div>
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              About
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {landmark.description}
            </p>
          </div>

          {/* How to reach */}
          {landmark.how_to_reach && (
            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                How to Reach
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                {landmark.how_to_reach}
              </p>
            </div>
          )}

          {/* Nearby areas */}
          {landmark.nearby_areas && landmark.nearby_areas.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Nearby Important Areas
              </h3>
              <div className="flex flex-wrap gap-2">
                {landmark.nearby_areas.map((area: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200"
                  >
                    📍 {area}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Connected Roads */}
          {landmark.connected_roads.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Connected Roads
              </h3>
              <div className="flex flex-wrap gap-2">
                {landmark.connected_roads.map((roadId) => (
                  <span
                    key={roadId}
                    className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded border border-blue-200"
                  >
                    🛣️ {roadId.replace('road_', 'Road ')}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tour navigation */}
          {isTourActive && (
            <div className="mt-auto pt-4 border-t border-gray-200">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onExitTour}
                  className="flex-1 py-2 px-3 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Exit Tour
                </button>
                <button
                  type="button"
                  onClick={onNextTourStep}
                  className="flex-1 py-2 px-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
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

  // Render selected road details
  if (selectedElement.type === 'road' && selectedElement.data) {
    const road = selectedElement.data as Road;

    return (
      <aside
        className="w-full h-full bg-white border-l border-gray-200 flex flex-col overflow-hidden"
        role="complementary"
        aria-label="Information panel"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-100 shrink-0 bg-gradient-to-r from-gray-50 to-white">
          <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full mb-2 ${getRoadTypeColor(road.type)}`}>
            {getRoadTypeLabel(road.type)}
          </span>
          <h2 className="text-lg font-bold text-gray-900">
            {road.name}
          </h2>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
          {/* Directional Flow */}
          <div>
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Direction of Flow
            </h3>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-semibold text-gray-700">{road.directional_flow.from}</span>
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
              <span className="text-sm font-semibold text-gray-700">{road.directional_flow.to}</span>
            </div>
            <span className={`inline-block mt-2 px-3 py-1 text-xs font-semibold rounded-full ${
              road.directional_flow.type === 'one-way'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-green-100 text-green-700'
            }`}>
              {road.directional_flow.type === 'one-way' ? '🔄 One-way' : '↔️ Bidirectional'}
            </span>
          </div>

          {/* Learning Note */}
          <div>
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              About This Road
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed bg-blue-50 p-3 rounded-lg border border-blue-100">
              {road.learning_note}
            </p>
          </div>

          {/* Connected Landmarks */}
          {road.connected_landmarks.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Landmarks on This Road
              </h3>
              <div className="flex flex-wrap gap-2">
                {road.connected_landmarks.map((landmarkId) => (
                  <span
                    key={landmarkId}
                    className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200"
                  >
                    📍 {landmarkId.replace('landmark_', '')}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Connected Roads */}
          {road.connected_roads.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Connected Roads
              </h3>
              <div className="flex flex-wrap gap-2">
                {road.connected_roads.map((roadId) => (
                  <span
                    key={roadId}
                    className="px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded border border-gray-300"
                  >
                    🛣️ {roadId.replace('road_', 'Road ')}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    );
  }

  // Default state – onboarding message
  return (
    <aside
      className="w-full h-full bg-gradient-to-b from-blue-50 to-white border-l border-gray-200 flex flex-col overflow-hidden"
      role="complementary"
      aria-label="Information panel"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 shrink-0">
        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
          Welcome
        </h2>
      </div>

      {/* Default / empty state */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-6">
        <div className="text-center">
          {/* Map pin icon */}
          <svg
            className="mx-auto w-12 h-12 text-blue-400 mb-4"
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

          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Explore the Corridor
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            Click on any landmark or road to learn about the Hyderabad IT corridor's connectivity and geography.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
          <div className="flex gap-3">
            <span className="text-lg">📍</span>
            <div>
              <p className="text-xs font-semibold text-gray-700">Landmarks</p>
              <p className="text-xs text-gray-600">Click markers to see details</p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-lg">🛣️</span>
            <div>
              <p className="text-xs font-semibold text-gray-700">Roads</p>
              <p className="text-xs text-gray-600">Click lines to see connections</p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-lg">🎬</span>
            <div>
              <p className="text-xs font-semibold text-gray-700">Guided Tour</p>
              <p className="text-xs text-gray-600">Learn the corridor step-by-step</p>
            </div>
          </div>
        </div>

        {/* Guided tour CTA */}
        <button
          type="button"
          onClick={onStartTour}
          className="mt-auto w-full py-3 px-4 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all shadow-md"
          aria-label="Start guided tour"
        >
          🎬 Start Guided Tour
        </button>
      </div>
    </aside>
  );
};

export default InfoPanel;
