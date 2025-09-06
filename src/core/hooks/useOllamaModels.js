import { useState, useEffect, useRef } from 'react';

const API_BASE_URL = 'http://127.0.0.1:5000';

export function useOllamaModels() {
  const [models, setModels] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const fetchModels = async () => {
      // Prevent multiple concurrent fetches
      if (fetchingRef.current) {
        console.log('[useOllamaModels] Fetch already in progress, skipping');
        return;
      }

      fetchingRef.current = true;
      console.log('[useOllamaModels] Starting to fetch models');

      try {
        const response = await fetch(`${API_BASE_URL}/models`);

        if (!mountedRef.current) {
          console.log('[useOllamaModels] Component unmounted, aborting');
          return;
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        const modelList = data.models || [];

        if (!mountedRef.current) {
          console.log('[useOllamaModels] Component unmounted after fetch, aborting');
          return;
        }

        console.log('[useOllamaModels] Fetched and setting models:', modelList);
        setModels(modelList);
        setError(null);

      } catch (err) {
        console.error('[useOllamaModels] Error fetching models:', err);
        if (mountedRef.current) {
          setError(err.message);
          // Don't clear existing models on error, keep them
          if (models.length === 0) {
            setModels([]);
          }
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
        fetchingRef.current = false;
      }
    };

    // Only fetch if we don't have models yet or if there was an error
    if (models.length === 0 && !error) {
      fetchModels();
    } else if (models.length > 0) {
      setLoading(false);
    }

    return () => {
      mountedRef.current = false;
    };
  }, []); // Empty dependency array - only run on mount

  // Provide a manual refresh function
  const refreshModels = () => {
    if (!fetchingRef.current) {
      setLoading(true);
      setError(null);
      const fetchModels = async () => {
        fetchingRef.current = true;
        try {
          const response = await fetch(`${API_BASE_URL}/models`);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data = await response.json();
          if (mountedRef.current) {
            const modelList = data.models || []
            setModels(modelList);
            setError(null);
          }
        } catch (err) {
          if (mountedRef.current) {
            setError(err.message);
          }
        } finally {
          if (mountedRef.current) {
            setLoading(false);
          }
          fetchingRef.current = false;
        }
      };
      fetchModels();
    }
  };

  return { models, error, loading, refreshModels };
}