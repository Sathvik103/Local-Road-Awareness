import type { SelectedElement, TourState, Road, Landmark } from '../types';

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

const getLandmarkTypeInfo = (type: string) => {
  switch (type) {
    case 'transit':
      return { label: 'Transit Hub', color: 'bg-emerald-100 text-emerald-700', icon: '🚇' };
    case 'residential':
      return { label: 'Residential', color: 'bg-purple-100 text-purple-700', icon: '🏘️' };
    case 'institution':
      return { label: 'Educational', color: 'bg-orange-100 text-orange-700', icon: '🎓' };
    case 'business':
      return { label: 'Business Hub', color: 'bg-blue-100 text-blue-700', icon: '🏢' };
    case 'area':
      return { label: 'Commercial Area', color: 'bg-gray-100 text-gray-700', icon: '🏙️' };
    case 'food':
      return { label: 'Food & Dining', color: 'bg-red-100 text-red-700', icon: '🍽️' };
    default:
      return { label: 'Landmark', color: 'bg-blue-100 text-blue-700', icon: '📍' };
  }
};

const getRoadTypeInfo = (type: string) => {
  switch (type) {
    case 'primary':
      return { label: 'Primary Highway', color: 'bg-blue-100 text-blue-700', icon: '🛣️' };
    case 'secondary':
      return { label: 'Secondary Road', color: 'bg-gray-100 text-gray-700', icon: '🛤️' };
    case 'local':
      return { label: 'Local Road', color: 'bg-slate-100 text-slate-700', icon: '🛣️' };
    default:
      return { label: 'Road', color: 'bg-blue-100 text-blue-700', icon: '🛣️' };
  }
};

const getRelativeToKukatpally = (landmarkName: string) => {
  switch (landmarkName) {
    case 'Miyapur Metro Station':
      return 'West of Kukatpally - Your starting point for metro travel to the city';
    case 'KPHB Colony':
      return 'You are in the heart of Kukatpally - The central residential hub';
    case 'JNTU College':
      return 'Southwest of KPHB - Educational zone serving thousands of students';
    case 'Hitech City':
      return 'South of Kukatpally - Major IT employment destination via Mumbai Highway';
    case 'Madhapur':
      return 'Southeast of Kukatpally - Commercial area connecting to IT corridor';
    case 'DLF Cyber City':
      return 'South of Kukatpally - Food destination popular with IT professionals';
    default:
      return 'Located in the Kukatpally corridor area';
  }
};

const getRoadImportance = (roadName: string) => {
  switch (roadName) {
    case 'Mumbai Highway (NH65)':
      return 'This is the main artery connecting Kukatpally to Hitech City. Used by thousands of IT professionals daily for commuting.';
    case 'Kukatpalli Main Connector':
      return 'This road links the residential KPHB area to the educational JNTU zone, serving students and residents.';
    case 'Hitech City Approach Road':
      return 'This approach road connects the IT hub to commercial areas and food destinations, vital for the tech ecosystem.';
    default:
      return 'This road serves as an important connector in the Kukatpally corridor.';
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
    const typeInfo = getLandmarkTypeInfo(landmark.type);
    const isTourActive = tourState.active;
    const currentTourStep = isTourActive ? tourState.sequence[tourState.currentStep] : null;

    return (
      <aside className="w-full h-full bg-white border-l border-gray-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between mb-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full ${typeInfo.color}`}>
              <span>{typeInfo.icon}</span>
              {typeInfo.label}
            </span>
            {isTourActive && currentTourStep && (
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                Step {currentTourStep.stepNumber}/{tourState.sequence.length}
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold text-gray-900 leading-tight">
            {landmark.name}
          </h1>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Tour message */}
          {isTourActive && currentTourStep && (
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-l-4 border-emerald-500 rounded-r-lg p-4">
              <p className="text-sm text-emerald-900 font-medium leading-relaxed">
                {currentTourStep.message}
              </p>
            </div>
          )}

          {/* Description */}
          <div>
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3">
              What is this place?
            </h2>
            <p className="text-gray-700 leading-relaxed">
              {landmark.description}
            </p>
          </div>

          {/* You are here relative to Kukatpally */}
          <div>
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3">
              Location relative to Kukatpally
            </h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-900 text-sm font-medium leading-relaxed">
                {getRelativeToKukatpally(landmark.name)}
              </p>
            </div>
          </div>

          {/* Where this leads */}
          {landmark.where_this_leads && (
            <div>
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3">
                Why this matters
              </h2>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-purple-900 text-sm font-medium leading-relaxed">
                  {landmark.where_this_leads}
                </p>
              </div>
            </div>
          )}

          {/* Nearby places */}
          {landmark.nearby_places && landmark.nearby_places.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3">
                What's nearby
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {landmark.nearby_places.map((place, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <span className="text-gray-400 text-sm">📍</span>
                    <span className="text-sm font-medium text-gray-700">{place}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tour navigation */}
          {isTourActive && (
            <div className="pt-4 border-t border-gray-200">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onExitTour}
                  className="flex-1 py-2.5 px-4 rounded-lg border border-gray-300 text-gray-700 text-sm font-bold hover:bg-gray-50 transition-colors"
                >
                  Exit Tour
                </button>
                <button
                  type="button"
                  onClick={onNextTourStep}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
                >
                  {tourState.currentStep < tourState.sequence.length - 1 ? 'Next →' : 'Finish'}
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
    const typeInfo = getRoadTypeInfo(road.type);

    return (
      <aside className="w-full h-full bg-white border-l border-gray-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full mb-3 ${typeInfo.color}`}>
            <span>{typeInfo.icon}</span>
            {typeInfo.label}
          </span>
          <h1 className="text-xl font-bold text-gray-900 leading-tight">
            {road.name}
          </h1>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Where it leads */}
          <div>
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3">
              Where this road leads
            </h2>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <span className="font-bold text-gray-700">{road.directional_flow.from}</span>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
                {road.directional_flow.type === 'bidirectional' && (
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                  </svg>
                )}
              </div>
              <span className="font-bold text-gray-700">{road.directional_flow.to}</span>
            </div>
            <div className="mt-3">
              <span className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-full ${
                road.directional_flow.type === 'one-way'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-green-100 text-green-700'
              }`}>
                {road.directional_flow.type === 'one-way' ? '→ One-way traffic' : '↔ Two-way traffic'}
              </span>
            </div>
          </div>

          {/* Why it matters */}
          <div>
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3">
              Why this road matters
            </h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-900 leading-relaxed text-sm font-medium">
                {getRoadImportance(road.name)}
              </p>
            </div>
          </div>

          {/* Connected landmarks */}
          {road.connected_landmarks.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3">
                Important places on this road
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {road.connected_landmarks.map((landmarkId) => {
                  const landmarkNames = {
                    'landmark_001': 'Miyapur Metro Station',
                    'landmark_002': 'KPHB Colony',
                    'landmark_003': 'JNTU College',
                    'landmark_004': 'Hitech City',
                    'landmark_005': 'Madhapur',
                    'landmark_006': 'DLF Cyber City',
                  };
                  const name = landmarkNames[landmarkId as keyof typeof landmarkNames] || landmarkId;
                  
                  return (
                    <div
                      key={landmarkId}
                      className="flex items-center gap-3 px-3 py-2 bg-emerald-50 rounded-lg border border-emerald-200"
                    >
                      <span className="text-emerald-600 text-sm">📍</span>
                      <span className="text-sm font-medium text-emerald-800">{name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>
    );
  }

  // Default state
  return (
    <aside className="w-full h-full bg-gradient-to-b from-blue-50 via-white to-purple-50 border-l border-gray-200 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100">
        <h1 className="text-lg font-bold text-gray-800">
          Learn Kukatpally Connections
        </h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69-.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">
            Understand the Corridor
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Discover how Kukatpally connects people to work, education, and daily life across Hyderabad.
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-blue-600 text-sm">🛣️</span>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Click a road</h3>
                <p className="text-xs text-gray-600">Learn where it leads and why it matters for daily commute</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-purple-600 text-sm">📍</span>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Click a landmark</h3>
                <p className="text-xs text-gray-600">Understand its role in the community and connections</p>
              </div>
            </div>
          </div>

          <button
            onClick={onStartTour}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl transition-all shadow-md"
          >
            🎯 Start Learning Journey
          </button>
        </div>
      </div>
    </aside>
  );
};

export default InfoPanel;