// A modern HTTP client for making async/await requests.
// Remember to install it: npm install axios --save-dev
const { default: axios } = require('axios');

// The native 'http' module is still excellent for handling response streams.
const http = require('http');
const fs = require('fs');

const FLASK_BASE_URL = 'http://127.0.0.1:5000';

/**
 * Registers all IPC event handlers for the application.
 * This keeps main.js clean and focused on window and process management.
 * @param {import('electron').IpcMain} ipcMain
 * @param {import('electron').Dialog} dialog
 */
function registerIpcHandlers(ipcMain, dialog) {
  console.log('[IPC] Registering all application IPC handlers...');

  // --- Ollama / AI Handlers ---

  /**
   * Fetches the list of available Ollama models from the Python backend.
   * This uses the modern async/await pattern for clean, readable code.
   */
  ipcMain.handle('get-models', async () => {
    console.log('[IPC] Handling "get-models" request...');
    try {
      // ✅ FIX: The endpoint is now the correct and consistent /api/models
      const response = await axios.get(`${FLASK_BASE_URL}/api/models`);
      console.log(`[IPC] Successfully fetched ${response.data.models.length} models.`);
      return response.data; // axios automatically parses JSON
    } catch (error) {
      console.error('[IPC] Error in "get-models":', error.message);
      // Return a structured error object that the React hook can easily check.
      return { error: `Failed to fetch models from the backend. Is the Python server and Ollama running?` };
    }
  });

  /**
   * Initiates a streaming chat request to the Python backend.
   * This uses ipcMain.on because it's a long-running process with multiple replies.
   */
  ipcMain.on('ollama-stream', (event, { model, messages }) => {
    console.log(`[IPC] Handling "ollama-stream" for model: ${model}`);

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

    const req = http.request(options, (res) => {
      res.on('data', (chunk) => {
        // ✅ FIX: The Python backend now sends newline-separated JSON objects.
        // We must parse each line individually before forwarding to the renderer.
        const chunkStr = chunk.toString();
        const jsonLines = chunkStr.split('\n').filter(line => line.trim() !== '');

        for (const line of jsonLines) {
          try {
            const parsed = JSON.parse(line);
            // The renderer will receive an object like { content: "..." } or { error: "..." }
            event.sender.send('ollama-stream-chunk', parsed);
          } catch (e) {
            console.error('[IPC] Error parsing JSON stream chunk:', e, 'Chunk was:', line);
          }
        }
      });

      res.on('end', () => {
        console.log('[IPC] Ollama stream ended.');
        event.sender.send('ollama-stream-end');
      });
    });

    req.on('error', (e) => {
      console.error(`[IPC] HTTP Request Error for ollama-stream: ${e.message}`);
      event.sender.send('ollama-stream-error', { error: e.message });
    });

    req.write(postData);
    req.end();
 
  });

  // ✅ New handler for stopping the stream
  ipcMain.on('ollama-stream-stop', () => {
    if (currentRequest) {
      console.log('[IPC] Aborting Ollama stream request...');
      currentRequest.destroy(); // Forcefully end the request
      currentRequest = null;
    }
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