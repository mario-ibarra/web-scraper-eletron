// src/core/contexts/AppContext.tsx (Updated)
import React, { createContext, useContext, ReactNode, useCallback } from 'react';
import { useChatState } from './chatContext';
import { useModelState } from './modelContext';
import { useStreamHandlers } from './streamContext';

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
  // Chat state
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | undefined;
  onSelectChat: (id: string) => void;
  handleNewChat: () => void;
  handleDeleteChat: (id: string) => void;
  handleRenameChat: (id: string, newTitle: string) => void;
  handleSendMessage: (userMessage: string, images?: string[]) => void;
  getCurrentChatTokenCount: () => number;
  updateCurrentChatTokenCount: (count: number) => void;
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
    isStreaming,
    resetTokenCount,
    handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    updateChatMessages,
    setChats,
    setIsStreaming,
    updateChatTokenCount,
    updateChatTitle, // Added this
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

  // ✅ Fixed: Properly get current chat token count by reading from the actual chat object
  const getCurrentChatTokenCount = (): number => {
    if (!currentChatId) return 0;

    // Read directly from the chats array to get the most current value
    const currentChat = chats.find(c => c.id === currentChatId);
    const count = currentChat?.tokenCount || 0;

    console.log('[AppContext] Getting token count for chat', currentChatId, ':', count, 'from chat:', currentChat);
    return count;
  };

  // ✅ Fixed: Properly update current chat token count
  const updateCurrentChatTokenCount = (count: number) => {
    if (currentChatId) {
      console.log('[AppContext] Updating token count for chat', currentChatId, 'to:', count);
      updateChatTokenCount(currentChatId, count);
    }
  };

  // ✅ Fixed: Stream handlers with proper token counting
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
    console.log('[AppContext] Sending message:', userMessage);

    setIsStreaming(true);
    resetTokenCount();

    const userMsg: Message = { role: 'user', content: userMessage, images: images };
    const assistantMsg: Message = { role: 'assistant', content: '' };

    // ✅ Fixed: Check if this is truly the first user message
    const currentChat = chats.find(c => c.id === currentChatId);
    const hasMessages = currentChat?.messages && currentChat.messages.length > 0;
    const isFirstMessage = !hasMessages;
    const newTitle = isFirstMessage ? userMessage.substring(0, 40) : null;

    console.log('[AppContext] Is first message:', isFirstMessage, 'Has messages:', hasMessages, 'New title:', newTitle);

    // Update chat title FIRST if needed
    if (newTitle) {
      console.log('[AppContext] Setting chat title for:', currentChatId, 'to:', newTitle);
      updateChatTitle(currentChatId, newTitle); // Use the updated function
    }

    // Then update messages
    updateChatMessages(currentChatId, (prevMessages) => {
      const updatedMessages = [...prevMessages, userMsg, assistantMsg];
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
    refreshModels
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};