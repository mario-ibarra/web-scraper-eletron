const axios = require('axios');
const { app, shell } = require('electron'); // Electron APIs for paths and system actions
const path = require('path');
const fs = require('fs').promises; // Use the promise-based version of fs for async/await

const OLLAMA_BASE_URL = 'http://127.0.0.1:11434';

// --- Helper function to get the correct model paths ---
function getModelPaths() {
  const isDev = !app.isPackaged;
  // 1. The user's personal models folder in a safe AppData location.
  const userModelsPath = path.join(app.getPath('userData'), 'models');

  // 2. The app's internal, bundled models folder (for the default model).
  // In dev, it's in `public/models`. In production, it's in the `resources` directory.
  const bundledModelsPath = isDev
    ? path.join(app.getAppPath(), 'public', 'models')
    : path.join(process.resourcesPath, 'public', 'models');

  return { userModelsPath, bundledModelsPath };
}

function register(ipcMain) {
  // --- Ollama model listing (unchanged) ---
  ipcMain.handle('get-models', async () => {
    console.log('[IPC] Handling "get-models" request via Ollama...');
    try {
      const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 5000 });
      const models = response.data.models.map(model => ({
        model: model.name, name: model.name, modified_at: model.modified_at,
        size: model.size, digest: model.digest, details: model.details || {},
        source: 'ollama'
      }));
      return { models };
    } catch (error) {
      console.error('[IPC] Error in "get-models":', error.message);
      return { error: `Failed to fetch models from Ollama.` };
    }
  });


  // --- NEW Local Model Listing Logic ---
  ipcMain.handle('getLocalModels', async () => {
    console.log('[IPC] Handling "getLocalModels" from the file system...');
    const { userModelsPath, bundledModelsPath } = getModelPaths();

    console.log(`[IPC] User models path: ${userModelsPath}`);
    console.log(`[IPC] Bundled models path: ${bundledModelsPath}`);

    try {
      // Step 1: Ensure the user's model directory exists.
      await fs.mkdir(userModelsPath, { recursive: true });

      // Step 2 (First Run Logic): Copy default models if they aren't already in the user's folder.
      try {
        const bundledModels = await fs.readdir(bundledModelsPath);
        const userModels = await fs.readdir(userModelsPath);

        for (const modelFile of bundledModels) {
          if (modelFile.toLowerCase().endsWith('.gguf') && !userModels.includes(modelFile)) {
            const sourcePath = path.join(bundledModelsPath, modelFile);
            const destPath = path.join(userModelsPath, modelFile);
            console.log(`[IPC] Copying default model "${modelFile}" to user directory...`);
            await fs.copyFile(sourcePath, destPath);
          }
        }
      } catch (copyError) {
        console.warn(`[IPC] Could not find or copy bundled models. This is okay if none are provided. Error: ${copyError.message}`);
      }

      // Step 3: Scan the user's directory for all .gguf files and return them.
      // The app will now ONLY show models from this single, user-managed folder.
      const userModelFiles = await fs.readdir(userModelsPath);
      const modelPromises = userModelFiles
        .filter(file => file.toLowerCase().endsWith('.gguf'))
        .map(async (file) => {
          const fullPath = path.join(userModelsPath, file);
          const stats = await fs.stat(fullPath);
          return {
            name: file,       // e.g., 'tinyllama.gguf'
            model: fullPath,  // The full path is what the backend will need later
            size: stats.size,
            source: 'local'
          };
        });

      const models = await Promise.all(modelPromises);
      console.log(`[IPC] Found ${models.length} local models.`);
      return { models };

    } catch (error) {
      console.error('[IPC] Critical error in "getLocalModels":', error);
      return { models: [], error: 'Failed to read local model directory.' };
    }
  });


  // --- NEW User-Friendly Handler to Open the Folder ---
  ipcMain.handle('open-models-folder', async () => {
    const { userModelsPath } = getModelPaths();
    console.log(`[IPC] Opening user models folder at: ${userModelsPath}`);
    // Ensure it exists before trying to open it, just in case.
    await fs.mkdir(userModelsPath, { recursive: true });
    shell.openPath(userModelsPath); // This opens Explorer/Finder to the right place!
    return { success: true };
  });


  // --- Placeholder handlers (unchanged) ---
  ipcMain.handle('getModelMetadata', async () => { return {}; });
  ipcMain.handle('downloadModel', async () => ({ success: false, error: 'Not implemented yet' }));
  ipcMain.handle('deleteModel', async () => ({ success: false, error: 'Not implemented yet' }));
  ipcMain.handle('setActiveModel', async () => ({ success: true }));
}

module.exports = { register };