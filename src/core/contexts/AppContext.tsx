import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { useChatState } from './chatContext';
import { useModelState } from './modelContext';
import { useStreamHandlers } from '@/core/hooks/useStreamHandlers';

export interface Message {
  role: string;
  content: string;
  images?: string[];
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  tokenCount?: number;
}

export interface Model {
  model: string;
  name: string;
  source: 'ollama' | 'local';
  size?: number;
  modified_at?: string;
  [key: string]: any;
}

export interface ModelsResponse {
  models?: Model[];
  error?: string;
}

export interface StreamChunk {
  content: string;
}

export interface StreamError {
  error?: string;
}

interface AppContextValue {
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | undefined;
  onSelectChat: (id: string) => void;
  handleNewChat: () => void;
  handleDeleteChat: (id: string) => void;
  handleRenameChat: (id: string, newTitle: string) => void;
  handleSendMessage: (userMessage: string, images?: string[]) => void;
  getCurrentChatTokenCount: () => number;
  updateCurrentChatTokenCount: (count: number, mode?: 'increment' | 'set') => void;
  resetTokenCount: () => void;
  isStreaming: boolean;
  handleStopStream: () => void;

  models: Model[];
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  modelSource: 'ollama' | 'local';
  setModelSource: (source: 'ollama' | 'local') => void;
  modelsLoading: boolean;
  refreshModels: () => Promise<void>;
}

interface AppProviderProps {
  children: ReactNode;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const useAppContext = (): AppContextValue => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const chatState = useChatState();
  const modelState = useModelState();

  const {
    chats,
    setChats, // Import setChats directly for atomic updates
    currentChatId,
    isStreaming,
    resetTokenCount,
    handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    updateChatMessages,
    setIsStreaming,
    updateChatTokenCount,
  } = chatState;

  const {
    models,
    selectedModel,
    setSelectedModel,
    modelSource,
    setModelSource,
    modelsLoading,
    refreshModels,
  } = modelState;

  const currentChat = chats.find(chat => chat.id === currentChatId);

  const getCurrentChatTokenCount = (): number => {
    return currentChat?.tokenCount || 0;
  };

  const updateCurrentChatTokenCount = (count: number, mode: 'increment' | 'set' = 'set') => {
    if (currentChatId) {
      updateChatTokenCount(currentChatId, count, mode);
    }
  };

  useStreamHandlers(
    modelSource,
    isStreaming,
    setIsStreaming,
    updateCurrentChatTokenCount,
    updateChatMessages,
    currentChatId
  );

  const handleSendMessage = (userMessage: string, images: string[] = []) => {
    if (!currentChatId || isStreaming || !selectedModel) {
      console.error('Send message blocked:', { currentChatId, isStreaming, selectedModel });
      return;
    }

    setIsStreaming(true);

    const userMsg: Message = { role: 'user', content: userMessage, images };
    const assistantMsg: Message = { role: 'assistant', content: '' };

    // --- ATOMIC STATE UPDATE ---
    // Perform all state mutations in a single updater function to avoid
    // race conditions from multiple `setChats` calls in the same handler.
    setChats(prevChats => {
      let messageHistoryForAPI: Message[] = [];

      const updatedChats = prevChats.map(chat => {
        if (chat.id === currentChatId) {
          // 1. Determine if it's the first message to set the title
          const isFirstMessage = !chat.messages || chat.messages.length === 0;
          const newTitle = isFirstMessage ? userMessage.substring(0, 40) : chat.title;

          // 2. Construct the message history for the API call *before* adding the empty assistant message
          messageHistoryForAPI = [...chat.messages, userMsg];

          // 3. Return the fully updated chat object in one go
          return {
            ...chat,
            title: newTitle, // Title is updated
            messages: [...chat.messages, userMsg, assistantMsg], // Messages are added
            updatedAt: new Date().toISOString(),
            tokenCount: 0, // Token count is reset
          };
        }
        return chat;
      });

      // Now that the state update is prepared, make the API call with the correct history.
      if (messageHistoryForAPI.length > 0) {
        if (modelSource === 'ollama') {
          window.electronAPI.streamChat({ model: selectedModel, messages: messageHistoryForAPI });
        } else {
          window.electronAPI.localStream({ model: selectedModel, messages: messageHistoryForAPI });
        }
      }

      return updatedChats;
    });
  };

  const handleStopStream = () => {
    if (modelSource === 'ollama') {
      window.electronAPI.stopStream();
    } else {
      window.electronAPI.stopLocalStream();
    }
    setIsStreaming(false);
  };

  const value: AppContextValue = {
    chats,
    currentChatId,
    currentChat,
    onSelectChat: handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    handleSendMessage,
    getCurrentChatTokenCount,
    updateCurrentChatTokenCount,
    resetTokenCount,
    isStreaming,
    handleStopStream,
    models,
    selectedModel,
    setSelectedModel,
    modelSource,
    setModelSource,
    modelsLoading,
    refreshModels,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export { AppProvider, useAppContext };