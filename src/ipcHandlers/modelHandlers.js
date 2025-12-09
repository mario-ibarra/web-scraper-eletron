// src/ipcHandlers/modelHandlers.js
const { app, shell, ipcMain, dialog } = require('electron'); // Added dialog
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs'); // For createReadStream/createWriteStream
const fetch = require('node-fetch');

const PYTHON_API_URL = 'http://127.0.0.1:5500';

function register() {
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
      const modelsArray = Object.values(modelsData);

      console.log(`[IPC] Successfully received ${modelsArray.length} models from backend.`);
      return { models: modelsArray, error: null };

    } catch (error) {
      console.error('[IPC] Critical error fetching models from Python:', error);
      return { models: [], error: 'Failed to connect to the Python backend. Is it running?' };
    }
  });

  ipcMain.handle('open-models-folder', async () => {
    const modelsPath = path.resolve(app.getAppPath(), 'backend', 'models');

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

  // Import model from file system
  ipcMain.handle('import-model', async (event) => {
    const modelsPath = path.resolve(app.getAppPath(), 'backend', 'models');

    // Open file dialog to select GGUF file
    const result = await dialog.showOpenDialog({
      title: 'Select GGUF Model File',
      filters: [
        { name: 'GGUF Models', extensions: ['gguf'] },
        { name: 'All Files', extensions: ['*'] }
      ],
      properties: ['openFile']
    });

    if (result.canceled || result.filePaths.length === 0) {
      return { success: false, canceled: true };
    }

    const sourcePath = result.filePaths[0];
    const fileName = path.basename(sourcePath);
    const destPath = path.join(modelsPath, fileName);

    console.log(`[IPC] Importing model from ${sourcePath} to ${destPath}`);

    // Check if file already exists
    try {
      await fs.access(destPath);
      return { success: false, error: `Model "${fileName}" already exists in the models folder.` };
    } catch {
      // File doesn't exist, proceed with copy
    }

    // Ensure models directory exists
    await fs.mkdir(modelsPath, { recursive: true });

    // Get file size for progress tracking
    const stats = await fs.stat(sourcePath);
    const totalSize = stats.size;
    let copiedSize = 0;

    return new Promise((resolve) => {
      const readStream = fsSync.createReadStream(sourcePath);
      const writeStream = fsSync.createWriteStream(destPath);

      readStream.on('data', (chunk) => {
        copiedSize += chunk.length;
        const progress = Math.round((copiedSize / totalSize) * 100);
        // Send progress update to renderer
        event.sender.send('import-model-progress', { progress, fileName, copiedSize, totalSize });
      });

      readStream.on('error', (err) => {
        console.error('[IPC] Error reading source file:', err);
        resolve({ success: false, error: `Failed to read source file: ${err.message}` });
      });

      writeStream.on('error', (err) => {
        console.error('[IPC] Error writing destination file:', err);
        resolve({ success: false, error: `Failed to write model file: ${err.message}` });
      });

      writeStream.on('finish', () => {
        console.log(`[IPC] Successfully imported model: ${fileName}`);
        resolve({ success: true, fileName, filePath: destPath });
      });

      readStream.pipe(writeStream);
    });
  });

  // Delete model from file system
  ipcMain.handle('deleteModel', async (event, modelPath) => {
    console.log(`[IPC] Deleting model: ${modelPath}`);

    if (!modelPath) {
      return { success: false, error: 'No model path provided' };
    }

    // Security check: ensure the path is within the models directory
    const modelsPath = path.resolve(app.getAppPath(), 'backend', 'models');
    const normalizedPath = path.normalize(modelPath);

    // Convert forward slashes to backslashes for Windows comparison
    const normalizedModelsPath = path.normalize(modelsPath);

    if (!normalizedPath.startsWith(normalizedModelsPath)) {
      console.error(`[IPC] Security: Attempted to delete file outside models folder: ${modelPath}`);
      return { success: false, error: 'Cannot delete files outside the models folder' };
    }

    try {
      await fs.unlink(normalizedPath);
      console.log(`[IPC] Successfully deleted model: ${modelPath}`);
      return { success: true };
    } catch (err) {
      console.error(`[IPC] Failed to delete model: ${err.message}`);
      return { success: false, error: `Failed to delete model: ${err.message}` };
    }
  });

  // Placeholder
  ipcMain.handle('downloadModel', async () => ({ success: false, error: 'Not implemented yet' }));
}

module.exports = { register };