import { useState } from 'react';

interface BottomNavbarProps {
  onExploreClick: () => void;
  onGuidedClick: () => void;
  onMyAreaClick: () => void;
  tourActive: boolean;
}

const BottomNavbar: React.FC<BottomNavbarProps> = ({
  onExploreClick,
  onGuidedClick,
  onMyAreaClick,
  tourActive,
}) => {
  const [activeTab, setActiveTab] = useState<'explore' | 'guided' | 'myarea'>('explore');

  const handleTabClick = (tab: 'explore' | 'guided' | 'myarea') => {
    setActiveTab(tab);
    switch (tab) {
      case 'explore':
        onExploreClick();
        break;
      case 'guided':
        onGuidedClick();
        break;
      case 'myarea':
        onMyAreaClick();
        break;
    }
  };

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[1000]">
      <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-lg px-2 py-2">
        <div className="flex items-center gap-1">
          {/* Explore Tab */}
          <button
            onClick={() => handleTabClick('explore')}
            className={`flex flex-col items-center px-4 py-2 rounded-xl transition-all duration-200 ${
              activeTab === 'explore'
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
            <span className="text-xs font-medium">Explore</span>
          </button>

          {/* Guided Tab */}
          <button
            onClick={() => handleTabClick('guided')}
            className={`flex flex-col items-center px-4 py-2 rounded-xl transition-all duration-200 relative ${
              activeTab === 'guided' || tourActive
                ? 'bg-emerald-100 text-emerald-700'
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            {tourActive && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
            )}
            <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z" />
            </svg>
            <span className="text-xs font-medium">Guided</span>
          </button>

          {/* My Area Tab */}
          <button
            onClick={() => handleTabClick('myarea')}
            className={`flex flex-col items-center px-4 py-2 rounded-xl transition-all duration-200 ${
              activeTab === 'myarea'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            <span className="text-xs font-medium">My Area</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BottomNavbar;