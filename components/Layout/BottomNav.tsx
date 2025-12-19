import React from 'react';
import { ViewState } from '../../types';

interface BottomNavProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  onCameraClick: () => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentView, onChangeView, onCameraClick }) => {
  const getIconClass = (view: ViewState) => 
    `flex flex-col items-center justify-center w-16 h-16 transition-all duration-300 ${currentView === view ? 'text-red-500 scale-110 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'text-gray-400 hover:text-gray-200'}`;

  if (currentView === 'onboarding') return null;
  if (currentView === 'camera') return null; // Hide nav in camera mode

  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 glass-panel-dark z-50 flex items-center justify-between px-12 pb-4 rounded-t-3xl">
      {/* News Tab */}
      <button onClick={() => onChangeView('news')} className={getIconClass('news')}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
        </svg>
        <span className="text-[10px] mt-1.5 font-semibold tracking-wide">NEWS</span>
      </button>

      {/* Camera FAB (Center) */}
       <button 
        onClick={onCameraClick}
        className="relative -top-6 w-20 h-20 bg-gradient-to-tr from-red-600 to-red-500 rounded-full flex items-center justify-center shadow-[0_8px_25px_-5px_rgba(220,38,38,0.5)] hover:scale-105 active:scale-95 transition-all border-4 border-black"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
          <circle cx="12" cy="13" r="4"></circle>
        </svg>
      </button>

      {/* Map Tab */}
      <button onClick={() => onChangeView('map')} className={getIconClass('map')}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
          <line x1="8" y1="2" x2="8" y2="18"></line>
          <line x1="16" y1="6" x2="16" y2="22"></line>
        </svg>
        <span className="text-[10px] mt-1.5 font-semibold tracking-wide">MAP</span>
      </button>
    </div>
  );
};

export default BottomNav;