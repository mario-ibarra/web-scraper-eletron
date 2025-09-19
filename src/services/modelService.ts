// src/services/modelService.ts
export interface LocalModel {
  id: string;
  name: string;
  path: string;
  size: number;
  downloaded: boolean;
  downloadUrl?: string;
  description?: string;
}

export interface ModelMetadata {
  [key: string]: LocalModel;
}

export const getModelMetadata = async (): Promise<ModelMetadata> => {
  try {
    const response = await window.electronAPI.getModelMetadata();
    return response;
  } catch (error) {
    console.error('Failed to fetch model metadata:', error);
    return {};
  }
};

export const downloadModel = async (modelId: string): Promise<boolean> => {
  try {
    const result = await window.electronAPI.downloadModel(modelId);
    return result.success;
  } catch (error) {
    console.error('Failed to download model:', error);
    return false;
  }
};

export const deleteModel = async (modelId: string): Promise<boolean> => {
  try {
    const result = await window.electronAPI.deleteModel(modelId);
    return result.success;
  } catch (error) {
    console.error('Failed to delete model:', error);
    return false;
  }
};

export const setActiveModel = async (modelId: string): Promise<boolean> => {
  try {
    const result = await window.electronAPI.setActiveModel(modelId);
    return result.success;
  } catch (error) {
    console.error('Failed to set active model:', error);
    return false;
  }
};