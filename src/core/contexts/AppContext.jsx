// src/core/contexts/AppContext.jsx
import React, { createContext, useContext } from 'react';
import { useAppState } from '../hooks/useAppState';
import { useOllamaModels } from '../hooks/useOllamaModels';

const AppContext = createContext();
export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const { models, error: modelsError, loading: modelsLoading } = useOllamaModels();
  const appState = useAppState(models);

  const handleSendMessage = (message) => {
    if (!appState.activeChat || appState.isLoading || !message.trim()) return;

    appState.setIsLoading(true);

    const userMessage = { role: 'user', content: message.trim() };
    appState.addMessageToActiveChat(userMessage);

    const assistantMessage = { role: 'assistant', content: '' };
    appState.addMessageToActiveChat(assistantMessage);

    const messagesForApi = [...appState.activeChat.messages, userMessage].map(({ role, content }) => ({ role, content }));

    window.electronAPI.onStreamChunk((data) => appState.appendContentToLastMessage(data.content));
    window.electronAPI.onStreamEnd(() => {
      appState.setIsLoading(false);
      window.electronAPI.removeStreamListeners();
    });
    window.electronAPI.onStreamError((error) => {
      appState.appendContentToLastMessage(`\n\n**Error:** ${error.error}`);
      appState.setIsLoading(false);
      window.electronAPI.removeStreamListeners();
    });

    window.electronAPI.streamChat({
      model: appState.selectedModel,
      messages: messagesForApi,
    });
  };

  const value = {
    ...appState,
    models,
    modelsError,
    modelsLoading,
    handleSendMessage,
    // Map state functions to the prop names your components expect
    onNewChat: appState.handleNewChat,
    onSelectChat: appState.handleSelectChat,
    onNavigate: appState.setActiveView,
    onOpenSettings: () => appState.setActiveView('settings'),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};