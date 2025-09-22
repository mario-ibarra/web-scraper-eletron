// src/App.tsx
import React from 'react';
import { AppProvider } from '@core/contexts/AppContext'; // Import the provider
import AppLayout from '@/shared/components/layout/AppLayout'; // Import the main layout
import { Toaster } from 'react-hot-toast'

const App: React.FC = () => {
  return (
    <AppProvider>
      <Toaster position="bottom-right" />
      <AppLayout />
    </AppProvider>
  );
};

export default App;