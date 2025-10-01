// src/core/contexts/AppContext.tsx
import React, { createContext, useContext, ReactNode } from 'react';
import { useChatState } from './chatContext';
// *** CHANGE 1: Import the NEW Model interface and the updated hook ***
import { useModelState, Model as NewModelInterface } from './modelContext';
import { useStreamHandlers } from '@/core/hooks/useStreamHandlers';
import { useTokenCounter } from '@/core/hooks/useTokenCounter';

// Keep your existing Chat and Message interfaces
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
  hidden?: boolean;
}

// *** This is where we define the AppContext's public interface ***
// We will use the new, more detailed Model interface here.
interface AppContextValue {
  // Chat state
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | undefined;
  onSelectChat: (id: string) => void;
  handleNewChat: () => void;
  handleDeleteChat: (id: string) => void;
  handleDeleteChats: (ids: string[]) => void;
  handleRenameChat: (id: string, newTitle: string) => void;
  handleSendMessage: (userMessage: string, images?: string[]) => void;
  getCurrentChatTokenCount: () => number;
  resetTokenCount: () => void;
  handleToggleHidden: (id: string) => void;

  // Stream state
  isStreaming: boolean;
  handleStopStream: () => void;

  // *** CHANGE 2: Update the model-related properties ***
  allModels: NewModelInterface[];       // All models from manifest (for management UI)
  models: NewModelInterface[];          // Renaming 'availableModels' to 'models' for component compatibility
  selectedModel: string;                // This is the model's full_path
  setSelectedModel: (modelPath: string) => void;
  modelsLoading: boolean;
  refreshModels: () => Promise<void>;
  modelsError: string | null;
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
  // --- State Hooks ---
  const chatState = useChatState();
  const modelState = useModelState(); // This now returns the new state shape
  const { countTokens } = useTokenCounter();

  // --- Destructure State ---
  const {
    chats,
    setChats,
    currentChatId,
    isStreaming,
    resetTokenCount,
    handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleDeleteChats,
    handleRenameChat,
    setIsStreaming,
    appendAssistantMessageChunk,
    handleToggleHidden,
  } = chatState;

  // *** CHANGE 3: Destructure the new properties from useModelState ***
  const {
    allModels,
    availableModels, // This is the list of downloaded models
    selectedModel,
    setSelectedModel,
    modelsLoading,
    refreshModels,
    modelsError,
  } = modelState;

  const currentChat = chats.find(chat => chat.id === currentChatId);

  // --- Stream Handling ---
  useStreamHandlers(
    'local', // Source is always local
    isStreaming,
    setIsStreaming,
    appendAssistantMessageChunk,
    currentChatId
  );

  // --- Core Functions ---
  const getCurrentChatTokenCount = (): number => {
    return currentChat?.tokenCount || 0;
  };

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

          const userMessageTokens = countTokens(userMsg.content);
          const newTotalTokenCount = (chat.tokenCount || 0) + userMessageTokens;
          console.log(`[AppContext] Updating token count: Old=${chat.tokenCount || 0}, UserMsg=${userMessageTokens}, New=${newTotalTokenCount}`);

          return {
            ...chat,
            title: newTitle,
            messages: [...chat.messages, userMsg, assistantMsg],
            updatedAt: new Date().toISOString(),
            tokenCount: newTotalTokenCount,
          };
        }
        return chat;
      });

      if (messageHistoryForAPI.length > 0) {
        // The selectedModel is now the full path, which is exactly what the backend needs
        window.electronAPI.localStream({ model: selectedModel, messages: messageHistoryForAPI });
      }

      return updatedChats;
    });
  };

  const handleStopStream = () => {
    window.electronAPI.stopLocalStream();
    setIsStreaming(false);
  };

  // --- Assemble Context Value ---
  // This is the public API of our context that components will consume.
  const value: AppContextValue = {
    // Chat
    chats,
    currentChatId,
    currentChat,
    onSelectChat: handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleDeleteChats,
    handleRenameChat,
    handleSendMessage,
    getCurrentChatTokenCount,
    resetTokenCount,
    handleToggleHidden,
    // Stream
    isStreaming,
    handleStopStream,
    // *** CHANGE 4: Provide the correct model state to the rest of the app ***
    allModels,
    // We map `availableModels` to `models` so your UI components don't need to change their prop names.
    models: availableModels,
    selectedModel,
    setSelectedModel,
    modelsLoading,
    refreshModels,
    modelsError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};