//src/core/hooks/useStreamHandlers.ts
import { useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { StreamChunk, StreamError } from '@/core/contexts/AppContext';

export const useStreamHandlers = (
  modelSource: 'ollama' | 'local',
  isStreaming: boolean,
  setIsStreaming: (streaming: boolean) => void,
  // Use our new atomic function
  appendAssistantMessageChunk: (chatId: string, chunkContent: string) => void,
  currentChatId: string | null
) => {
  const handleStreamChunk = useCallback((chunk: StreamChunk) => {
    if (chunk.content && currentChatId) {
      console.log('[StreamHandlers] Received chunk for chat', currentChatId, ':', chunk.content);
      // Call the single, atomic update function
      appendAssistantMessageChunk(currentChatId, chunk.content);
    }
  }, [currentChatId, appendAssistantMessageChunk]);

  const handleStreamEnd = useCallback(() => {
    setIsStreaming(false);
  }, [setIsStreaming]);

  const handleStreamError = useCallback((error: StreamError) => {
    console.error('[StreamHandlers] Stream error:', error);
    toast.error(`An error occurred: ${error.error || 'Unknown stream error'}`);
    setIsStreaming(false);
  }, [setIsStreaming]);

  useEffect(() => {
    console.log('[StreamHandlers] Re-registering listeners for chat:', currentChatId);

    window.electronAPI.removeStreamListeners();
    window.electronAPI.removeLocalStreamListeners();

    if (modelSource === 'ollama') {
      window.electronAPI.onStreamChunk(handleStreamChunk);
      window.electronAPI.onStreamEnd(handleStreamEnd);
      window.electronAPI.onStreamError(handleStreamError);
    } else {
      window.electronAPI.onLocalStreamChunk(handleStreamChunk);
      window.electronAPI.onLocalStreamEnd(handleStreamEnd);
      window.electronAPI.onLocalStreamError(handleStreamError);
    }

    return () => {
      console.log('[StreamHandlers] Cleaning up listeners.');
      window.electronAPI.removeStreamListeners();
      window.electronAPI.removeLocalStreamListeners();
    };
  }, [modelSource, handleStreamChunk, handleStreamEnd, handleStreamError, currentChatId]);
};