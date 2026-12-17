import React from 'react';
import { useLocation } from 'react-router-dom';

const MinimalBackground = ({ children }) => {
  const location = useLocation();

  // Apply the selected page background consistently.
  return (
    <div className="relative min-h-screen w-full bg-[var(--app-bg-gradient)] overflow-x-hidden transition-colors duration-180">
      {/* Page background */}
      <div className="fixed inset-0 z-0 bg-[var(--app-bg-gradient)] transition-colors duration-180"></div>
      
      {/* Content wrapper */}
      <div className="relative z-10 w-full h-full flex flex-col min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default MinimalBackground;
