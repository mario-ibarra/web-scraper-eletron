// src/core/contexts/modelContext.ts
import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '@/core/hooks/useLocalStorage';
import { Model } from './AppContext';

export const useModelState = () => {
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useLocalStorage<string>('selectedModel', '');
  const [modelSource, setModelSource] = useLocalStorage<'ollama' | 'local'>('modelSource', 'ollama');
  const [modelsLoading, setModelsLoading] = useState<boolean>(false);
  const [lastFetchSource, setLastFetchSource] = useState<'ollama' | 'local' | null>(null);

  const refreshModels = useCallback(async () => {
    // Prevent multiple simultaneous requests
    if (modelsLoading) {
      console.log('[ModelContext] Skipping refresh, already loading');
      return;
    }

    // Prevent fetching the same source repeatedly
    if (lastFetchSource === modelSource) {
      console.log(`[ModelContext] Skipping refresh, already fetched ${modelSource} models`);
      return;
    }

    setModelsLoading(true);
    setLastFetchSource(modelSource);

    try {
      let response: any;

      if (modelSource === 'ollama') {
        response = await window.electronAPI.getModels();
      } else {
        response = await window.electronAPI.getLocalModels();
      }

      if (response.models && response.models.length > 0) {
        // Add source information to models
        const modelsWithSource = response.models.map((model: any) => ({
          ...model,
          source: modelSource
        }));

        setModels(modelsWithSource);
        const modelTags = modelsWithSource.map((m: Model) => m.model);
        if (!selectedModel || !modelTags.includes(selectedModel)) {
          setSelectedModel(modelTags[0]);
        }
      } else {
        setModels([]);
      }
    } catch (error) {
      console.error(`Error fetching ${modelSource} models:`, error);
      setModels([]);
    } finally {
      setModelsLoading(false);
    }
  }, [modelSource, selectedModel, setSelectedModel, modelsLoading, lastFetchSource]);

  // Effect to fetch available models when source changes - with proper dependencies
  useEffect(() => {
    let isMounted = true;

    const fetchModels = async () => {
      if (!isMounted) return;

      // Reset last fetch source when changing model source to allow fetching
      if (lastFetchSource !== modelSource) {
        setLastFetchSource(null);
      }

      await refreshModels();
    };

    fetchModels();

    return () => {
      isMounted = false;
    };
  }, [modelSource, refreshModels, lastFetchSource]);

  // Reset last fetch source when model source changes
  useEffect(() => {
    setLastFetchSource(null);
  }, [modelSource]);

  return {
    models,
    setModels,
    selectedModel,
    setSelectedModel,
    modelSource,
    setModelSource,
    modelsLoading,
    setModelsLoading,
    refreshModels
  };
};