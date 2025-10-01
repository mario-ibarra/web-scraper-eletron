// src/ipcHandlers/modelHandlers.js
const { app, shell, ipcMain } = require('electron'); // Correctly include ipcMain
const path = require('path');
const fs = require('fs').promises;
const fetch = require('node-fetch'); // <-- THIS IS THE CRITICAL FIX

const PYTHON_API_URL = 'http://127.0.0.1:5001';

function register() { // Removed ipcMain from args as we import it directly
  ipcMain.handle('getLocalModels', async () => {
    console.log('[IPC] Handling "getLocalModels" by fetching from Python backend...');
    try {
      const response = await fetch(`${PYTHON_API_URL}/api/get_local_models`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[IPC] Python API responded with status: ${response.status}`, errorText);
        throw new Error(`Python API error: ${response.statusText}`);
      }

      const modelsData = await response.json();

      // The Python backend returns a dictionary { "id1": {...}, "id2": {...} }
      // We must convert it to an array for the frontend to map over.
      const modelsArray = Object.values(modelsData);

      console.log(`[IPC] Successfully received ${modelsArray.length} models from backend.`);
      return { models: modelsArray, error: null };

    } catch (error) {
      console.error('[IPC] Critical error fetching models from Python:', error);
      // Ensure we always return an object with a 'models' array to prevent frontend crashes
      return { models: [], error: 'Failed to connect to the Python backend. Is it running?' };
    }
  });

  ipcMain.handle('open-models-folder', async () => {
    // This path must correctly point to your backend's models directory
    const modelsPath = path.resolve(app.getAppPath(), '..', 'backend', 'models');

    console.log(`[IPC] Opening models folder at: ${modelsPath}`);
    try {
      await fs.mkdir(modelsPath, { recursive: true });
      shell.openPath(modelsPath);
      return { success: true };
    } catch (e) {
      console.error("Failed to open models folder:", e);
      return { success: false, error: e.message };
    }
  });

  // Placeholders
  ipcMain.handle('downloadModel', async () => ({ success: false, error: 'Not implemented yet' }));
  ipcMain.handle('deleteModel', async () => ({ success: false, error: 'Not implemented yet' }));
}

module.exports = { register };