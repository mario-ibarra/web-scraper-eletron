// src/shared/components/layout/AppLayout.jsx - CORRECTED VERSION

import React from 'react';
import Sidebar from './Sidebar';
import MainContent from './MainContent'; // <-- I've renamed MainLayout to be clearer

// ✅ Accept the rest of the props (...appState)
const AppLayout = ({ children, ...appState }) => (
  <div className="flex flex-1">
    {/* ✅ Pass all the props down to Sidebar */}
    <Sidebar {...appState} />

    {/* ✅ MainContent will now contain the header and the main view */}
    <MainContent {...appState}>
      {children}
    </MainContent>
  </div>
);

export default AppLayout;