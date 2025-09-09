import React from 'react';
import { AppProvider } from '@core/contexts/AppContext'; // Import the provider
import AppLayout from '@shared/components/layout/AppLayout'; // Import the main layout

function App() {
  return (
    <AppProvider>
      <AppLayout />
    </AppProvider>
  );
}

export default App;