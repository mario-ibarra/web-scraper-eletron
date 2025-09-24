import { useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { StreamChunk, StreamError } from '@/core/contexts/AppContext';
import { useTokenCounter } from '@/core/hooks/useTokenCounter';

export const useStreamHandlers = (
  modelSource: 'ollama' | 'local',
  isStreaming: boolean,
  setIsStreaming: (streaming: boolean) => void,
  updateCurrentChatTokenCount: (count: number, mode: 'increment' | 'set') => void,
  updateChatMessages: (chatId: string, updater: (messages: any[]) => any[]) => void,
  currentChatId: string | null
) => {
  const { countTokens } = useTokenCounter();

  const handleStreamChunk = useCallback((chunk: StreamChunk) => {
    // This function is now guaranteed to have the latest currentChatId
    if (chunk.content && currentChatId) {
      console.log('[StreamHandlers] Received chunk for chat', currentChatId, ':', chunk.content);
      updateCurrentChatTokenCount(countTokens(chunk.content), 'increment');

      updateChatMessages(currentChatId, (prevMessages) => {
        if (prevMessages.length > 0) {
          const lastMessage = prevMessages[prevMessages.length - 1];
          if (lastMessage.role === 'assistant') {
            const updatedMessages = [...prevMessages];
            updatedMessages[updatedMessages.length - 1] = {
              ...lastMessage,
              content: lastMessage.content + chunk.content
            };
            return updatedMessages;
          }
        }
        return prevMessages;
      });
    }
  }, [currentChatId, updateChatMessages, updateCurrentChatTokenCount, countTokens]);

  const handleStreamEnd = useCallback(() => {
    setIsStreaming(false);
  }, [setIsStreaming]);

  const handleStreamError = useCallback((error: StreamError) => {
    console.error('[StreamHandlers] Stream error:', error);
    toast.error(`An error occurred: ${error.error || 'Unknown stream error'}`);
    setIsStreaming(false);
  }, [setIsStreaming]);

  useEffect(() => {
    // This effect now correctly handles listener registration and cleanup.
    // It removes old listeners and adds new ones whenever the handlers change.
    console.log('[StreamHandlers] Re-registering listeners for chat:', currentChatId);

    // 1. Remove any and all previous listeners to prevent duplicates
    //    and ensure we're not listening with stale callbacks.
    window.electronAPI.removeStreamListeners();
    window.electronAPI.removeLocalStreamListeners();

    // 2. Register the listeners with the latest handler functions.
    if (modelSource === 'ollama') {
      window.electronAPI.onStreamChunk(handleStreamChunk);
      window.electronAPI.onStreamEnd(handleStreamEnd);
      window.electronAPI.onStreamError(handleStreamError);
    } else { // 'local'
      window.electronAPI.onLocalStreamChunk(handleStreamChunk);
      window.electronAPI.onLocalStreamEnd(handleStreamEnd);
      window.electronAPI.onLocalStreamError(handleStreamError);
    }

    // 3. The returned function is the cleanup. It runs when the component
    //    unmounts OR just before the effect runs again.
    return () => {
      console.log('[StreamHandlers] Cleaning up listeners.');
      window.electronAPI.removeStreamListeners();
      window.electronAPI.removeLocalStreamListeners();
    };
  }, [modelSource, handleStreamChunk, handleStreamEnd, handleStreamError, currentChatId]); // Added currentChatId for explicit logging
};