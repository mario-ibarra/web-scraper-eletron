//src/services/ollamaService.ts

interface ModelInfo {
  name: string;
  modified_at: string;
  size: number;
  digest: string;
}

const API_BASE_URL = 'http://127.0.0.1:5000';

/**
 * Fetches the list of available Ollama models from the backend.
 * @returns {Promise<Array>} A promise that resolves to an array of model objects.
 */
export const getOllamaModels = async (): Promise<ModelInfo[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/models`);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch models: ${response.status} ${errorText}`);
    }

    const data: ModelInfo[] = await response.json();
    return data;

  } catch (error: any) {
    console.error("Error in getOllamaModels service:", error);
    throw error;
  }
};