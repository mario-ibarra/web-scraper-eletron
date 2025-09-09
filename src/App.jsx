// src/App.jsx
import React from 'react';
import { useAppContext } from '@core/contexts/AppContext';
import AppLayout from '@shared/components/layout/AppLayout';

import ChatWindow from '@features/chat/components/ChatWindow';
import ChatHistory from '@shared/components/common/ChatHistory';
import SettingsView from '@features/settings/SettingsView';

function App() {
  // ✅ Get state from context
  const appState = useAppContext();

  // ✅ Destructure only what you need. `fontSettings` is removed.
  const { activeView, modelsLoading, modelsError } = appState;

  return (
    // ✅ The `style` prop has been removed from this div.
    // The `font-sans` class from Tailwind will now pick up the font from your global.css
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <AppLayout {...appState}>
        <main className="flex-1 overflow-y-auto">
          {modelsLoading && <div className="flex items-center justify-center h-full">Loading...</div>}
          {modelsError && <div className="flex items-center justify-center h-full text-red-500">Error loading models.</div>}
          {!modelsLoading && !modelsError && (
            <>
              {activeView === 'chat' && <ChatWindow />}
              {activeView === 'history' && <ChatHistory {...appState} />}
              {activeView === 'settings' && <SettingsView />}
            </>
          )}
        </main>
      </AppLayout>
    </div>
  );
}

export default App;