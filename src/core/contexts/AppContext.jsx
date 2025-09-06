import React, { createContext, useContext, useState } from 'react';
import { useAppState } from '../hooks/useAppState';
import { useOllamaModels } from '../hooks/useOllamaModels';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const { models, error: modelsError, loading: modelsLoading } = useOllamaModels();
  const appState = useAppState(models);

  // Add model selection state
  const [selectedModel, setSelectedModel] = useState(models?.[0]?.model || 'llama3.1');

  // Simulate loading state for message sending
  const [isLoading, setIsLoading] = useState(false);

  // Basic message sending logic
  const handleSendMessage = async (message) => {
    if (!appState.activeChat) return;
    setIsLoading(true);

    const newMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    const updatedChat = {
      ...appState.activeChat,
      messages: [...appState.activeChat.messages, newMessage],
      updatedAt: new Date(),
    };

    appState.handleUpdateChat(updatedChat);

    // Simulate response delay
    setTimeout(() => {
      const botReply = {
        role: 'assistant',
        content: `Echo: ${message}`,
        timestamp: new Date(),
      };

      const finalChat = {
        ...updatedChat,
        messages: [...updatedChat.messages, botReply],
        updatedAt: new Date(),
      };

      appState.handleUpdateChat(finalChat);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <AppContext.Provider
      value={{
        ...appState,
        models,
        modelsError,
        modelsLoading,
        selectedModel,
        setSelectedModel,
        isLoading,
        handleSendMessage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};