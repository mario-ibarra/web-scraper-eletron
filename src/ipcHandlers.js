const { default: axios } = require('axios');
const http = require('http');
const fs = require('fs');
const mime = require('mime-types');

// ✅ THE FIX: Corrected the typo in the IP address.
const FLASK_BASE_URL = 'http://127.0.0.1:5000';

// This is Ollama's actual, direct API endpoint
const OLLAMA_BASE_URL = 'http://127.0.0.1:11434';

function registerIpcHandlers(ipcMain, dialog) {
  console.log('[IPC] Registering all application IPC handlers...');

  let currentRequest = null;

  // --- Model Handler (Still uses Python - this is fine) ---
  ipcMain.handle('get-models', async () => {
    console.log('[IPC] Handling "get-models" request via Python backend...');
    try {
      // This call will now succeed with the correct IP address.
      const response = await axios.get(`${FLASK_BASE_URL}/api/models`);
      return response.data;
    } catch (error) {
      console.error('[IPC] Error in "get-models":', error.message);
      return { error: `Failed to fetch models from the backend.` };
    }
  });

  // --- Chat Handler (Connects DIRECTLY to Ollama - This is correct and working) ---
  ipcMain.on('ollama-stream', (event, { model, messages }) => {
    console.log(`[IPC] Handling "ollama-stream" for model: ${model} (CONNECTING DIRECTLY TO OLLAMA)`);

    if (currentRequest) {
      currentRequest.destroy();
    }

    // Clean the image data right here in JavaScript
    for (const message of messages) {
      if (message.images && message.images.length > 0) {
        console.log('[IPC] Pre-processing image data for Ollama...');
        message.images = message.images.map(imgDataUrl => {
          return imgDataUrl.split(',')[1];
        });
      }
    }

    const payload = { model, messages, stream: true };
    const postData = JSON.stringify(payload);

    const options = {
      hostname: '127.0.0.1',
      port: 11434, // Ollama's default port
      path: '/api/chat', // Ollama's chat endpoint
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    // Make the request directly to Ollama
    currentRequest = http.request(options, (res) => {
      res.on('data', (chunk) => {
        const chunkStr = chunk.toString();
        const jsonLines = chunkStr.split('\n').filter(line => line.trim() !== '');

        for (const line of jsonLines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.message && parsed.message.content) {
              event.sender.send('ollama-stream-chunk', { content: parsed.message.content });
            }
            if (parsed.done) {
              console.log('[IPC] Ollama stream finished.');
              event.sender.send('ollama-stream-end');
              currentRequest = null;
            }
          } catch (e) {
            console.error('[IPC] Error parsing JSON chunk from Ollama:', e, 'Chunk was:', line);
          }
        }
      });
      res.on('end', () => {
        if (currentRequest) {
          console.log('[IPC] Ollama stream connection closed.');
          event.sender.send('ollama-stream-end');
          currentRequest = null;
        }
      });
    });

    currentRequest.on('error', (e) => {
      console.error(`[IPC] Direct Ollama Request Error: ${e.message}`);
      event.sender.send('ollama-stream-error', { error: `Could not connect to Ollama: ${e.message}` });
      currentRequest = null;
    });

    currentRequest.write(postData);
    currentRequest.end();
  });

  // This stop handler is correct.
  ipcMain.on('ollama-stream-stop', () => {
    if (currentRequest) {
      console.log('[IPC] Aborting direct Ollama stream request...');
      currentRequest.destroy();
      currentRequest = null;
    }
  });

  // --- All other handlers are unchanged and correct ---
  ipcMain.handle('dialog:open-image', async (event) => {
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

  ipcMain.handle('dialog:save', async (event, options) => {
    return await dialog.showSaveDialog(options);
  });

  ipcMain.handle('file:write', async (event, filePath, content) => {
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
}

module.exports = { registerIpcHandlers };