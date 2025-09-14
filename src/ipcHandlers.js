const { default: axios } = require('axios');
const http = require('http'); // Required for streaming and stopping
const fs = require('fs');
const mime = require('mime-types');


const FLASK_BASE_URL = 'http://127.0.0.1:5000';

/**
 * Registers all IPC event handlers for the application.
 * @param {import('electron').IpcMain} ipcMain
 * @param {import('electron').Dialog} dialog
 */
function registerIpcHandlers(ipcMain, dialog) {
  console.log('[IPC] Registering all application IPC handlers...');

  // This variable holds the active streaming request.
  // It's declared here so both the 'start' and 'stop' handlers can access it.
  let currentRequest = null;

  // --- Ollama / AI Handlers ---

  // Use AXIOS for simple, one-off requests like getting the model list.
  ipcMain.handle('get-models', async () => {
    console.log('[IPC] Handling "get-models" request...');
    try {
      const response = await axios.get(`${FLASK_BASE_URL}/api/models`);
      console.log(`[IPC] Successfully fetched ${response.data.models.length} models.`);
      return response.data;
    } catch (error) {
      console.error('[IPC] Error in "get-models":', error.message);
      return { error: `Failed to fetch models from the backend.` };
    }
  });

  // Use native HTTP for streaming, which is essential for the stop functionality.
  ipcMain.on('ollama-stream', (event, { model, messages }) => {
    console.log(`[IPC] Handling "ollama-stream" for model: ${model}`);

    // If a stream is already running, destroy it before starting a new one.
    if (currentRequest) {
      console.warn('[IPC] A stream was already in progress. Aborting it to start a new one.');
      currentRequest.destroy();
    }

    const postData = JSON.stringify({ model, messages, stream: true });

    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/chat/stream',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    // Assign the new request to our shared variable. This is the key step.
    currentRequest = http.request(options, (res) => {
      res.on('data', (chunk) => {
        const chunkStr = chunk.toString();
        const jsonLines = chunkStr.split('\n').filter(line => line.trim() !== '');

        for (const line of jsonLines) {
          try {
            const parsed = JSON.parse(line);
            event.sender.send('ollama-stream-chunk', parsed);
          } catch (e) {
            console.error('[IPC] Error parsing JSON stream chunk:', e, 'Chunk was:', line);
          }
        }
      });

      res.on('end', () => {
        console.log('[IPC] Ollama stream ended successfully.');
        event.sender.send('ollama-stream-end');
        currentRequest = null; // Clean up the reference.
      });
    });

    // Handle network errors for the request itself.
    currentRequest.on('error', (e) => {
      console.error(`[IPC] HTTP Request Error for ollama-stream: ${e.message}`);
      event.sender.send('ollama-stream-error', { error: e.message });
      currentRequest = null; // Clean up the reference on error.
    });

    // Write the data and start the request.
    currentRequest.write(postData);
    currentRequest.end();
  });

  // This handler is triggered by the stop button in the UI.
  ipcMain.on('ollama-stream-stop', () => {
    if (currentRequest) {
      console.log('[IPC] Received stop signal. Aborting Ollama stream request...');
      currentRequest.destroy(); // Forcefully end the request.
      currentRequest = null;    // Clean up the reference.
    }
  });

  // ✅ FIX: This is the handler that was being called but didn't exist in the preload script.
  // It's responsible for showing the dialog AND reading the file as Base64.
  ipcMain.handle('dialog:open-image', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] }],
    });
    if (!canceled && filePaths.length > 0) {
      try {
        const imagePath = filePaths[0];
        const data = fs.readFileSync(imagePath);
        const base64 = data.toString('base64');
        const mimeType = mime.lookup(imagePath) || 'application/octet-stream';
        return { canceled: false, file: { path: imagePath, mimeType, base64 } };
      } catch (err) {
        console.error('Failed to read image file:', err);
        return { canceled: true, error: err.message };
      }
    }
    return { canceled: true, filePaths: [] };
  });

  // --- File System and Dialog Handlers ---

  ipcMain.handle('dialog:open-video', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Videos', extensions: ['mp4', 'avi', 'mov', 'mkv'] }],
    });
    return { canceled, filePaths };
  });

  ipcMain.handle('dialog:save', async (event, options) => {
    return await dialog.showSaveDialog(options);
  });

  ipcMain.handle('file:write', async (event, filePath, content) => {
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      return { success: true };
    } catch (err) {
      console.error('[IPC] File Write Error:', err);
      return { success: false, error: err.message };
    }
  });

  console.log('[IPC] All handlers have been successfully registered.');

}

module.exports = { registerIpcHandlers };