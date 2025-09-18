// src/renderer.tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css'
// import 'react-hot-toast/dist/all.css'; // Load default styles
import './styles/themes/toast.css'
import { AppProvider } from '@core/contexts/AppContext';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Failed to find the root element');
}

const root = createRoot(container);

root.render(
  <AppProvider>
    <App />
  </AppProvider>
);