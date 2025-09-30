import { useState, useCallback, useEffect } from 'react';
import { useLocalStorage } from '@/core/hooks/useLocalStorage'; // Use the original hook
import { v4 as uuidv4 } from 'uuid';
import { Chat, Message } from './AppContext';
import { useTokenCounter } from '@/core/hooks/useTokenCounter'; // Import the hook here

export const useChatState = () => {
  const [chats, setChats] = useLocalStorage<Chat[]>('chats', []);
  const [currentChatId, setCurrentChatId] = useLocalStorage<string | null>('currentChatId', null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  // Use the hook inside the custom hook to get the countTokens function
  const { countTokens } = useTokenCounter();

  const resetTokenCount = useCallback(() => {
    if (currentChatId) {
      console.log('[ChatContext] Resetting token count for chat:', currentChatId);
      setChats(prevChats =>
        prevChats.map(chat =>
          chat.id === currentChatId ? { ...chat, tokenCount: 0 } : chat
        )
      );
    }
  }, [currentChatId, setChats]);

  const handleSelectChat = (id: string) => {
    setCurrentChatId(id);
  };

  const handleNewChat = () => {
    const newChat: Chat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tokenCount: 0,
      hidden: false, // Add hidden property with default value
    };
    console.log('[ChatContext] Creating new chat:', newChat);
    setChats(prevChats => [newChat, ...prevChats]);
    setCurrentChatId(newChat.id);
  };

  // FIXED: Batch delete function - single state update
  const handleDeleteChats = (ids: string[]) => {
    const idsSet = new Set(ids);
    setChats(prevChats => {
      const filteredChats = prevChats.filter(chat => !idsSet.has(chat.id));

      // If any of the deleted chats was the current chat, clear current chat
      if (idsSet.has(currentChatId || '')) {
        setCurrentChatId(null);
      }

      return filteredChats;
    });
  };

  const handleDeleteChat = (id: string) => {
    setChats(prevChats => {
      const filteredChats = prevChats.filter(chat => chat.id !== id);

      // If the deleted chat was the current chat, clear current chat
      if (currentChatId === id) {
        setCurrentChatId(null);
      }

      return filteredChats;
    });
  };

  const handleRenameChat = (id: string, newTitle: string) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === id ? { ...chat, title: newTitle, updatedAt: new Date().toISOString() } : chat
      )
    );
  };

  // NEW: Toggle chat visibility
  const handleToggleHidden = (id: string) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === id ? { ...chat, hidden: !chat.hidden } : chat
      )
    );
  };

  // DEPRECATED - We are replacing this with the atomic function below
  const updateChatMessages = useCallback((chatId: string, updater: (messages: Message[]) => Message[]) => {
    setChats(prevChats => {
      const updated = prevChats.map(chat => {
        if (chat.id === chatId) {
          const updatedMessages = updater(chat.messages || []);
          return {
            ...chat,
            messages: updatedMessages,
            updatedAt: new Date().toISOString()
          };
        }
        return chat;
      });
      return [...updated];
    });
  }, [setChats]);

  // DEPRECATED - This logic is now inside appendAssistantMessageChunk
  const updateChatTokenCount = useCallback((chatId: string, count: number, mode: 'increment' | 'set' = 'set') => {
    setChats(prevChats => {
      const updated = prevChats.map(chat => {
        if (chat.id === chatId) {
          const newCount = mode === 'increment'
            ? (chat.tokenCount || 0) + count
            : count;
          return { ...chat, tokenCount: newCount };
        }
        return chat;
      });
      return [...updated];
    });
  }, [setChats]);

  // --- NEW ATOMIC FUNCTION ---
  const appendAssistantMessageChunk = useCallback((chatId: string, chunkContent: string) => {
    const chunkTokenCount = countTokens(chunkContent);

    setChats(prevChats => {
      return prevChats.map(chat => {
        if (chat.id === chatId) {
          // 1. Update token count
          const newTokenCount = (chat.tokenCount || 0) + chunkTokenCount;

          // 2. Update messages
          const updatedMessages = [...chat.messages];
          const lastMessage = updatedMessages[updatedMessages.length - 1];
          if (lastMessage && lastMessage.role === 'assistant') {
            lastMessage.content += chunkContent;
          }

          console.log(`[ChatContext] Appending chunk. New token count: ${newTokenCount}`);

          return {
            ...chat,
            messages: updatedMessages,
            tokenCount: newTokenCount,
          };
        }
        return chat;
      });
    });
  }, [setChats, countTokens]);

  useEffect(() => {
    // This is for debugging
    const currentChat = chats.find(c => c.id === currentChatId);
    if (currentChat) {
      console.log('[ChatContext] Current chat state:', {
        id: currentChat.id,
        title: currentChat.title,
        tokenCount: currentChat.tokenCount,
        messages: currentChat.messages.length,
        hidden: currentChat.hidden,
      });
    }
  }, [chats, currentChatId]);

  return {
    chats,
    setChats,
    currentChatId,
    setCurrentChatId,
    isStreaming,
    setIsStreaming,
    resetTokenCount,
    handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleDeleteChats, // Add the batch delete function
    handleRenameChat,
    handleToggleHidden, // Add this to the return object
    updateChatMessages, // Kept for now if used elsewhere
    updateChatTokenCount, // Kept for now if used elsewhere
    appendAssistantMessageChunk, // Export the new atomic function
  };
};