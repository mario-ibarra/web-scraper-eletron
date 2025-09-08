import React from 'react';

import { useOllamaModels } from '@core/hooks/useOllamaModels';
import { useAppState } from '@core/hooks/useAppState';
import { AppProvider } from '@core/contexts/AppContext';
import Sidebar from '@shared/components/layout/Sidebar';

import ChatWindow from '@features/chat/components/ChatWindow';
import ChatHistory from '@shared/components/common/ChatHistory';
import SettingsView from '@features/settings/SettingsView';


function App() {

  const { models, error, loading } = useOllamaModels();
  const appState = useAppState(models);
  
  const handleNavigate = (view) => {
    appState.setActiveView(view);   // or whatever your context uses
  };
  return (
    <div className="flex h-screen bg-gray-900 text-white font-sans" style={{ fontFamily: appState.fontSettings.fontFamily, fontSize: `${appState.fontSettings.fontSize}px` }}>
      <Sidebar {...appState} />
      <main className="flex-1 bg-gray-900 text-white">
        {loading && <div className="flex items-center justify-center h-full">Loading models...</div>}
        {error && <div className="flex items-center justify-center h-full text-red-500">Error: {error}</div>}
        {!loading && !error && (
          <>
            {appState.activeView === 'chat' && <ChatWindow {...appState} />}
            { appState.activeView === 'history' && <ChatHistory {...appState} /> }
            {appState.activeView === 'settings' && <SettingsView {...appState} />}
         
          </>
        )}
      </main>
    </div>
  );
}

export default App;