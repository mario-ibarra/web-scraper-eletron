// src/core/contexts/modelContext.ts
import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '@/core/hooks/useLocalStorage';

export interface Model {
  model: string;
  name: string;
  source: 'local';
  size?: number;
  modified_at?: string;
  path?: string;
  [key: string]: any;
}

export const useModelState = () => {
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [modelSource] = useState<'local'>('local');
  const [modelsLoading, setModelsLoading] = useState<boolean>(false);
  const [modelsError, setModelsError] = useState<string | null>(null);

  // Load models from local storage or scan local directory
  const loadLocalModels = useCallback(async () => {
    setModelsLoading(true);
    setModelsError(null);

    try {
      // Get models from backend - only local models now
      const response = await window.electronAPI.getLocalModels();

      if (response.error) {
        throw new Error(response.error);
      }

      const localModels: Model[] = (response.models || []).map((model: any) => ({
        model: model.model || model.name || model.path,
        name: model.name || model.model || model.path,
        source: 'local',
        size: model.size,
        path: model.path,
        modified_at: model.modified_at
      }));

      setModels(localModels);

      // Set default model if none selected
      if (!selectedModel && localModels.length > 0) {
        setSelectedModel(localModels[0].model);
      }
    } catch (error) {
      console.error('Error loading local models:', error);
      setModelsError(error instanceof Error ? error.message : 'Failed to load models');
      setModels([]);
    } finally {
      setModelsLoading(false);
    }
  }, [selectedModel]);

  // Initialize models on mount
  useEffect(() => {
    loadLocalModels();
  }, [loadLocalModels]);

  const refreshModels = useCallback(async () => {
    await loadLocalModels();
  }, [loadLocalModels]);

  const setModelSource = (source: 'local') => {
    // Do nothing - always local
  };

  return {
    models,
    selectedModel,
    setSelectedModel,
    modelSource,
    setModelSource,
    modelsLoading,
    refreshModels,
    modelsError,
  };
};