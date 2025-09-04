import { useState, useEffect } from 'react';
import { getOllamaModels } from '../services/ollamaService';

export const useOllamaModels = () => {
  const [models, setModels] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        const fetchedModels = await getOllamaModels();
        console.log('[useOllamaModels] Fetched and setting models:', fetchedModels);

        setModels(fetchedModels);
      } catch (err) {
        setError(err.message || 'Failed to fetch models');
        console.error('[useOllamaModels] Error fetching models:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
  }, []);

  return { models, error, loading };
};

export default useOllamaModels;
