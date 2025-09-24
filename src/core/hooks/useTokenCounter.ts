// src/core/hooks/useTokenCounter.ts
import { useCallback } from 'react';

/**
 * Crude token approximation based on whitespace splitting.
 * You can replace this with a real tokenizer like tiktoken or gpt-3-encoder later.
 */
export const useTokenCounter = () => {
  const countTokens = useCallback((text: string): number => {
    if (!text) return 0;
    return text.trim().split(/\s+/).length;
  }, []);

  const countMessageTokens = useCallback((messages: { content: string }[]): number => {
    return messages.reduce((total, msg) => total + countTokens(msg.content), 0);
  }, [countTokens]);

  return { countTokens, countMessageTokens };
};