import { useOllamaModels } from './hooks/useOllamaModels';
import { useAppState } from './core/hooks/useApState';
import Sidebar from './components/sidebar/Sidebar';
import ChatWindow from './features/chat/components/ChatWindow';
import HistoryView from './shared/components/common/ChatHistory';
import SettingsView from './features/settings/SettingsView';
// etc...

function App() {
  const { models, error, loading } = useOllamaModels();
  const appState = useAppState(models);

  return (
    <div className="flex h-screen bg-gray-900 text-white font-sans" style={{ fontFamily: appState.fontSettings.fontFamily, fontSize: `${appState.fontSettings.fontSize}px` }}>
      <Sidebar {...appState} />
      <main className="flex-1 bg-gray-900 text-white">
        {loading && <div className="flex items-center justify-center h-full">Loading models...</div>}
        {error && <div className="flex items-center justify-center h-full text-red-500">Error: {error}</div>}
        {!loading && !error && (
          <>
            {appState.activeView === 'chat' && <ChatView {...appState} />}
            {appState.activeView === 'history' && <HistoryView {...appState} />}
            {appState.activeView === 'settings' && <SettingsView {...appState} />}
            {/* etc... */}
          </>
        )}
      </main>
    </div>
  );
}

export default App;