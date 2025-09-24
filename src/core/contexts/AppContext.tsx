import React, { createContext, useContext, ReactNode } from 'react';
import { useChatState } from './chatContext';
import { useModelState } from './modelContext';
import { useStreamHandlers } from '@/core/hooks/useStreamHandlers';
import { useTokenCounter } from '@/core/hooks/useTokenCounter'; // Import the token counter hook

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
  const { countTokens } = useTokenCounter(); // Instantiate the hook to get the counter function

  const {
    chats,
    setChats,
    currentChatId,
    isStreaming,
    resetTokenCount,
    handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    setIsStreaming,
    appendAssistantMessageChunk,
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

  useStreamHandlers(
    modelSource,
    isStreaming,
    setIsStreaming,
    appendAssistantMessageChunk,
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

    setChats(prevChats => {
      let messageHistoryForAPI: Message[] = [];

      const updatedChats = prevChats.map(chat => {
        if (chat.id === currentChatId) {
          const isFirstMessage = !chat.messages || chat.messages.length === 0;
          const newTitle = isFirstMessage ? userMessage.substring(0, 40) : chat.title;
          messageHistoryForAPI = [...chat.messages, userMsg];

          // --- FIX START: Cumulative Token Count ---
          // 1. Calculate tokens for the new user message
          const userMessageTokens = countTokens(userMsg.content);
          // 2. Add them to the existing count
          const newTotalTokenCount = (chat.tokenCount || 0) + userMessageTokens;
          console.log(`[AppContext] Updating token count: Old=${chat.tokenCount || 0}, UserMsg=${userMessageTokens}, New=${newTotalTokenCount}`);
          // --- FIX END ---

          return {
            ...chat,
            title: newTitle,
            messages: [...chat.messages, userMsg, assistantMsg],
            updatedAt: new Date().toISOString(),
            tokenCount: newTotalTokenCount, // Use the new cumulative count
          };
        }
        return chat;
      });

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