// src/core/hooks/useOllamaModels.js
import { useState, useEffect, useRef } from 'react';

export function useOllamaModels() {
  const [models, setModels] = useState([]); // Array of { model: "llama3", ... }
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchingRef = useRef(false);
  const mountedRef = useRef(true);

  const fetchModels = async () => {
    if (fetchingRef.current) return;

    fetchingRef.current = true;
    console.log('[useOllamaModels] Starting to fetch models via Electron API...');

    try {
      const result = await window.electronAPI.getModels();

      if (!mountedRef.current) return;

      // ✅ Ollama returns { models: [...] }, so extract it
      if (result?.error) {
        throw new Error(result.error);
      }

      if (!result || !Array.isArray(result.models)) {
        throw new Error('Invalid response format: expected { models: [...] }');
      }

      // ✅ Normalize: Ollama uses `name`, we want `model` to match ModelSelector
      const normalizedModels = result.models.map(m => ({
        model: m.name, // 👈 critical: ModelSelector expects `modelInfo.model`
        ...m           // 👈 keep all other properties (size, digest, etc.)
      }));

      console.log('[useOllamaModels] Fetched and normalized models:', normalizedModels);
      setModels(normalizedModels);
      setError(null);

    } catch (err) {
      console.error('[useOllamaModels] Error fetching models:', err);
      if (mountedRef.current) {
        setError(err.message || 'Unknown error fetching models.');
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
      fetchingRef.current = false;
    }
  };

  // ✅ Retry logic with normalization built-in
  const fetchWithRetry = async (retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        setLoading(true);
        const result = await window.electronAPI.getModels();

        if (!mountedRef.current) return;

        if (result?.error) {
          throw new Error(result.error);
        }

        if (!result || !Array.isArray(result.models)) {
          throw new Error('Invalid response format');
        }

        const normalizedModels = result.models.map(m => ({
          model: m.name,
          ...m
        }));

        if (mountedRef.current) {
          setModels(normalizedModels);
          setError(null);
        }
        break; // Success → break out of retry loop

      } catch (err) {
        console.warn(`[useOllamaModels] Retry ${i + 1} failed:`, err.message || err);
        if (i === retries - 1 && mountedRef.current) {
          setError('Failed to fetch Ollama models after retries.');
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    }
  };

  useEffect(() => {
    mountedRef.current = true;

    // Only fetch if we don’t already have models and no error
    if (models.length === 0 && !error) {
      fetchWithRetry();
    } else {
      setLoading(false); // If we have cached models or error, stop loading
    }

    return () => {
      mountedRef.current = false;
    };
  }, []); // Only on mount

  const refreshModels = () => {
    if (!fetchingRef.current) {
      setLoading(true);
      setError(null);
      fetchModels(); // Reuse main fetch logic
    }
  };

  return { models, error, loading, refreshModels };
}