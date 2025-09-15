import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css'
// import 'react-hot-toast/dist/all.css'; // Load default styles
import './styles/themes/toast.css'
import { AppProvider } from '@core/contexts/AppContext';

const root = createRoot(document.getElementById('root'));

root.render(
  <AppProvider>
    <App />
  </AppProvider>
);
