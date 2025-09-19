// src/ipcHandlers/modelHandlers.js
const axios = require('axios');

const FLASK_BASE_URL = 'http://127.0.0.1:5000';
const OLLAMA_BASE_URL = 'http://127.0.0.1:11434';

function register(ipcMain) {
  // Ollama model listing (current implementation)
  ipcMain.handle('get-models', async () => {
    console.log('[IPC] Handling "get-models" request via Ollama...');
    try {
      const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 5000 });
      const models = response.data.models.map(model => ({
        model: model.name,
        name: model.name,
        modified_at: model.modified_at,
        size: model.size,
        digest: model.digest,
        details: model.details || {},
        source: 'ollama'
      }));
      return { models };
    } catch (error) {
      console.error('[IPC] Error in "get-models":', error.message);
      return { error: `Failed to fetch models from Ollama.` };
    }
  });

  // Local model management handlers
  ipcMain.handle('getLocalModels', async () => {
    console.log('[IPC] Handling "getLocalModels" request...');
    try {
      // First check if the Flask server is running
      await axios.get(`${FLASK_BASE_URL}/health`, { timeout: 2000 });

      const response = await axios.get(`${FLASK_BASE_URL}/api/local/models`, { timeout: 5000 });
      const models = response.data.models.map(model => ({
        ...model,
        source: 'local'
      }));
      return { models };
    } catch (error) {
      console.error('[IPC] Error in "getLocalModels":', error.message);
      // Return empty models array instead of error to prevent infinite retries
      return { models: [] };
    }
  });

  // Add placeholder handlers for model management (to be implemented later)
  ipcMain.handle('getModelMetadata', async () => {
    return {};
  });

  ipcMain.handle('downloadModel', async (event, modelId) => {
    return { success: false, error: 'Not implemented yet' };
  });

  ipcMain.handle('deleteModel', async (event, modelId) => {
    return { success: false, error: 'Not implemented yet' };
  });

  ipcMain.handle('setActiveModel', async (event, modelId) => {
    return { success: true };
  });
}

module.exports = { register };