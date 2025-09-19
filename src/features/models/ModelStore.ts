// src/features/models/modelStore.ts
import { create } from 'zustand';
import { LocalModel, ModelMetadata, getModelMetadata } from '@/services/modelService';

interface ModelState {
  models: LocalModel[];
  activeModelId: string | null;
  loading: boolean;
  initialized: boolean;
  initialize: () => Promise<void>;
  refreshModels: () => Promise<void>;
  setActiveModel: (modelId: string) => Promise<void>;
  downloadModel: (modelId: string) => Promise<boolean>;
  deleteModel: (modelId: string) => Promise<boolean>;
}

export const useModelStore = create<ModelState>()((set, get) => ({
  models: [],
  activeModelId: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;

    set({ loading: true });
    try {
      const metadata: ModelMetadata = await getModelMetadata();
      const models = Object.values(metadata);

      // Get active model from localStorage or set first available
      const savedActiveModel = localStorage.getItem('activeModelId');
      const activeModelId = savedActiveModel && models.some(m => m.id === savedActiveModel)
        ? savedActiveModel
        : models.length > 0 ? models[0].id : null;

      set({ models, activeModelId, initialized: true });

      if (activeModelId) {
        localStorage.setItem('activeModelId', activeModelId);
      }
    } catch (error) {
      console.error('Failed to initialize model store:', error);
    } finally {
      set({ loading: false });
    }
  },

  refreshModels: async () => {
    set({ loading: true });
    try {
      const metadata: ModelMetadata = await getModelMetadata();
      const models = Object.values(metadata);
      set({ models });
    } catch (error) {
      console.error('Failed to refresh models:', error);
    } finally {
      set({ loading: false });
    }
  },

  setActiveModel: async (modelId) => {
    try {
      const success = await window.electronAPI.setActiveModel(modelId);
      if (success) {
        set({ activeModelId: modelId });
        localStorage.setItem('activeModelId', modelId);
      }
    } catch (error) {
      console.error('Failed to set active model:', error);
    }
  },

  downloadModel: async (modelId) => {
    try {
      const success = await window.electronAPI.downloadModel(modelId);
      if (success) {
        // Refresh models after download
        get().refreshModels();
      }
      return success;
    } catch (error) {
      console.error('Failed to download model:', error);
      return false;
    }
  },

  deleteModel: async (modelId) => {
    try {
      const success = await window.electronAPI.deleteModel(modelId);
      if (success) {
        // Refresh models after deletion
        get().refreshModels();

        // If deleted model was active, select another one
        if (get().activeModelId === modelId) {
          const remainingModels = get().models.filter(m => m.id !== modelId);
          if (remainingModels.length > 0) {
            get().setActiveModel(remainingModels[0].id);
          } else {
            set({ activeModelId: null });
            localStorage.removeItem('activeModelId');
          }
        }
      }
      return success;
    } catch (error) {
      console.error('Failed to delete model:', error);
      return false;
    }
  }
}));