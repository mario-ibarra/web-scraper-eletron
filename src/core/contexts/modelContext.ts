// src/core/contexts/modelContext.ts
import { useState, useEffect, useCallback } from 'react';

// This interface should be correct based on our last update
export interface Model {
  id: string;
  name: string;
  path: string;
  full_path: string;
  size: number;
  size_on_disk?: number;
  downloaded: boolean;
  downloadUrl: string;
  description: string;
}

export const useModelState = () => {
  const [allModels, setAllModels] = useState<Model[]>([]);
  const [availableModels, setAvailableModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [modelsLoading, setModelsLoading] = useState<boolean>(true);
  const [modelsError, setModelsError] = useState<string | null>(null);

  const loadLocalModels = useCallback(async () => {
    console.log("[React] 1. Firing 'loadLocalModels' function.");
    setModelsLoading(true);
    setModelsError(null);

    try {
      const response = await window.electronAPI.getLocalModels();

      // --- DEBUG LOG 1: See the raw response from the main process ---
      console.log("[React] 2. Received raw response from IPC:", response);

      if (response.error || !response.models) {
        throw new Error(response.error || 'Received an invalid response from the main process.');
      }

      const allFetchedModels: Model[] = response.models;
      setAllModels(allFetchedModels);

      // --- DEBUG LOG 2: See the models after they are put into state ---
      console.log("[React] 3. All models from manifest:", allFetchedModels);

      // Filter for models that are actually downloaded and ready to use
      const downloaded = allFetchedModels.filter(model => model.downloaded);
      setAvailableModels(downloaded);

      // --- DEBUG LOG 3: See the filtered list of available models ---
      console.log("[React] 4. Filtered for available (downloaded) models:", downloaded);

      if (downloaded.length > 0) {
        const currentModelIsValid = downloaded.some(m => m.full_path === selectedModel);
        if (!selectedModel || !currentModelIsValid) {
          console.log("[React] 5. Setting default model to:", downloaded[0].name);
          setSelectedModel(downloaded[0].full_path);
        }
      } else {
        console.log("[React] 5. No downloaded models found. Clearing selected model.");
        setSelectedModel('');
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      console.error('[React] 6. CRITICAL ERROR in loadLocalModels:', errorMessage);
      setModelsError(`Failed to load models: ${errorMessage}`);
      setAllModels([]);
      setAvailableModels([]);
    } finally {
      setModelsLoading(false);
    }
  }, [selectedModel]);

  useEffect(() => {
    loadLocalModels();
  }, []); // Intentionally empty to run only once on mount

  const refreshModels = useCallback(async () => {
    await loadLocalModels();
  }, [loadLocalModels]);

  return {
    allModels,
    availableModels,
    selectedModel,
    setSelectedModel,
    modelsLoading,
    refreshModels,
    modelsError,
  };
};