// src/core/hooks/useStreamHandlers.ts
import { useEffect, useRef } from 'react';

export const useStreamHandlers = (
  modelSource: 'local',
  isStreaming: boolean,
  setIsStreaming: (streaming: boolean) => void,
  appendAssistantMessageChunk: (chatId: string, chunk: string) => void,
  currentChatId: string | null
) => {
  const isStreamingRef = useRef(isStreaming);

  useEffect(() => {
    isStreamingRef.current = isStreaming;
  }, [isStreaming]);

  useEffect(() => {
    if (!currentChatId) return;

    console.log(`[StreamHandlers] Re-registering listeners for chat: ${currentChatId}`);

    // Remove existing listeners before adding new ones
    window.electronAPI.removeLocalStreamListeners?.();

    const handleStreamChunk = (data: { content: string; done?: boolean; error?: string }) => {
      if (data.error) {
        console.error('[StreamHandlers] Stream error:', data.error);
        setIsStreaming(false);
        return;
      }

      if (data.done) {
        console.log('[StreamHandlers] Stream completed');
        setIsStreaming(false);
        return;
      }

      if (data.content && isStreamingRef.current) {
        appendAssistantMessageChunk(currentChatId, data.content);
      }
    };

    const handleStreamEnd = () => {
      console.log('[StreamHandlers] Stream ended');
      setIsStreaming(false);
    };

    const handleStreamError = (error: { error: string }) => {
      console.error('[StreamHandlers] Stream error:', error.error);
      setIsStreaming(false);
    };

    // Register listeners
    window.electronAPI.onLocalStreamChunk(handleStreamChunk);
    window.electronAPI.onLocalStreamEnd(handleStreamEnd);
    window.electronAPI.onLocalStreamError(handleStreamError);

    // Cleanup function
    return () => {
      console.log('[StreamHandlers] Removing listeners for chat:', currentChatId);
      window.electronAPI.removeLocalStreamListeners?.();
    };
  }, [currentChatId, setIsStreaming, appendAssistantMessageChunk]);
};