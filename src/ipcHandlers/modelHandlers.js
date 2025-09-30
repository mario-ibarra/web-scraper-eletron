const { app, shell } = require('electron');
const path = require('path');
const fs = require('fs').promises;

function register(ipcMain) {
  ipcMain.handle('getLocalModels', async () => {
    console.log('[IPC] Handling "getLocalModels" from ./public/models only...');

    // Only use the public models directory (ComfyUI approach)
    const modelsPath = app.isPackaged
      ? path.join(process.resourcesPath, 'public', 'models')
      : path.join(app.getAppPath(), 'public', 'models');

    console.log(`[IPC] Models path: ${modelsPath}`);

    try {
      const models = [];
      const processedNames = new Set(); // Track model names to avoid duplicates

      // Read all files in the public models directory
      const files = await fs.readdir(modelsPath, { withFileTypes: true });

      for (const entry of files) {
        if (entry.isFile() && entry.name.toLowerCase().endsWith('.gguf')) {
          const fullPath = path.join(modelsPath, entry.name);
          const stats = await fs.stat(fullPath);

          // Skip small files (< 100MB) - likely not real models
          if (stats.size < 100_000_000) continue;

          if (!processedNames.has(entry.name)) {
            models.push({
              name: entry.name,
              model: fullPath.replace(/\\/g, '\\\\'), // for JSON safety
              size: stats.size,
              source: 'bundled'  // All models come from public/models
            });
            processedNames.add(entry.name);
          }
        } else if (entry.isDirectory()) {
          // Handle subdirectories in public/models
          const subDirPath = path.join(modelsPath, entry.name);
          const subFiles = await fs.readdir(subDirPath, { withFileTypes: true });
          for (const subFile of subFiles) {
            if (subFile.isFile() && subFile.name.toLowerCase().endsWith('.gguf')) {
              const fullPath = path.join(subDirPath, subFile.name);
              const stats = await fs.stat(fullPath);

              // Skip small files (< 100MB)
              if (stats.size < 100_000_000) continue;

              const modelName = `${entry.name}/${subFile.name}`;
              if (!processedNames.has(modelName)) {
                models.push({
                  name: subFile.name,
                  model: fullPath.replace(/\\/g, '\\\\'),
                  size: stats.size,
                  source: 'bundled'
                });
                processedNames.add(modelName);
              }
            }
          }
        }
      }

      console.log(`[IPC] Found ${models.length} unique models in public/models.`);
      return { models };
    } catch (error) {
      console.error('[IPC] Critical error in "getLocalModels":', error);
      return { models: [], error: 'Failed to read public models directory.' };
    }
  });

  ipcMain.handle('open-models-folder', async () => {
    const modelsPath = app.isPackaged
      ? path.join(process.resourcesPath, 'public', 'models')
      : path.join(app.getAppPath(), 'public', 'models');

    console.log(`[IPC] Opening public models folder at: ${modelsPath}`);
    await fs.mkdir(modelsPath, { recursive: true });
    shell.openPath(modelsPath);
    return { success: true };
  });

  ipcMain.handle('getModelMetadata', async () => ({}));
  ipcMain.handle('downloadModel', async () => ({ success: false, error: 'Not implemented yet' }));
  ipcMain.handle('deleteModel', async () => ({ success: false, error: 'Not implemented yet' }));
  ipcMain.handle('setActiveModel', async () => ({ success: true }));
}

module.exports = { register };