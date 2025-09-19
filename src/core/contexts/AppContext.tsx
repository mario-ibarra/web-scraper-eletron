// src/core/contexts/AppContext.tsx
import React, { createContext, useContext, ReactNode } from 'react';
import { useChatState } from './chatContext';
import { useModelState } from './modelContext';
import { useStreamHandlers } from './streamContext';
import toast from 'react-hot-toast';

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
  // Chat state
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | undefined;
  onSelectChat: (id: string) => void;
  handleNewChat: () => void;
  handleDeleteChat: (id: string) => void;
  handleRenameChat: (id: string, newTitle: string) => void;
  handleSendMessage: (userMessage: string, images?: string[]) => void;
  tokenCount: number;
  resetTokenCount: () => void;
  isStreaming: boolean;
  handleStopStream: () => void;

  // Model state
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

export const useAppContext = (): AppContextValue => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const chatState = useChatState();
  const modelState = useModelState();

  const {
    chats,
    currentChatId,
    tokenCount,
    isStreaming,
    resetTokenCount,
    handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    updateChatMessages,
    setChats,
    setIsStreaming
  } = chatState;

  const {
    models,
    selectedModel,
    setSelectedModel,
    modelSource,
    setModelSource,
    modelsLoading,
    refreshModels
  } = modelState;

  useStreamHandlers(
    modelSource,
    isStreaming,
    setIsStreaming,
    chatState.setTokenCount,
    updateChatMessages, // ✅ Pass the improved update function
    currentChatId
  );

  const handleSendMessage = (userMessage: string, images: string[] = []) => {
    if (!currentChatId || isStreaming || !selectedModel) {
      console.error('Send message blocked:', { currentChatId, isStreaming, selectedModel });
      return;
    }
    setIsStreaming(true);
    resetTokenCount();

    const userMsg: Message = { role: 'user', content: userMessage, images: images };
    const assistantMsg: Message = { role: 'assistant', content: '' };

    // ✅ Improved message handling
    updateChatMessages(currentChatId, (prevMessages) => {
      const needsTitle = prevMessages.length === 0;
      const newTitle = needsTitle ? userMessage.substring(0, 40) : null;

      const updatedMessages = [...prevMessages, userMsg, assistantMsg];

      // Update chat title if needed
      if (newTitle) {
        setChats(prevChats =>
          prevChats.map(chat =>
            chat.id === currentChatId ? { ...chat, title: newTitle } : chat
          )
        );
      }

      return updatedMessages;
    });

    if (modelSource === 'ollama') {
      window.electronAPI.streamChat({ model: selectedModel, messages: [...(chats.find(c => c.id === currentChatId)?.messages || []), userMsg] });
    } else {
      window.electronAPI.localStream({ model: selectedModel, messages: [...(chats.find(c => c.id === currentChatId)?.messages || []), userMsg] });
    }
  };

  const handleStopStream = () => {
    console.log('[AppContext] User requested to stop stream.');
    if (modelSource === 'ollama') {
      window.electronAPI.stopStream();
    } else {
      window.electronAPI.stopLocalStream();
    }
    setIsStreaming(false);
  };

  const currentChat = chats.find(chat => chat.id === currentChatId);

  const value: AppContextValue = {
    chats,
    currentChatId,
    currentChat,
    onSelectChat: handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    handleSendMessage,
    tokenCount,
    resetTokenCount,
    isStreaming,
    handleStopStream,
    models,
    selectedModel,
    setSelectedModel,
    modelSource,
    setModelSource,
    modelsLoading,
    refreshModels
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};