// src/ipcHandlers/chatHandlers.js
const http = require('http');

let currentOllamaRequest = null;
let currentLocalRequest = null;

function register(ipcMain) {
  // Ollama chat streaming (current implementation)
  ipcMain.on('ollama-stream', (event, { model, messages }) => {
    console.log(`[IPC] Handling "ollama-stream" for model: ${model} (CONNECTING DIRECTLY TO OLLAMA)`);

    if (currentOllamaRequest) {
      currentOllamaRequest.destroy();
    }

    // Clean the image data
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
      port: 11434,
      path: '/api/chat',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    currentOllamaRequest = http.request(options, (res) => {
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
              currentOllamaRequest = null;
            }
          } catch (e) {
            console.error('[IPC] Error parsing JSON chunk from Ollama:', e, 'Chunk was:', line);
          }
        }
      });
      res.on('end', () => {
        if (currentOllamaRequest) {
          console.log('[IPC] Ollama stream connection closed.');
          event.sender.send('ollama-stream-end');
          currentOllamaRequest = null;
        }
      });
    });

    currentOllamaRequest.on('error', (e) => {
      console.error(`[IPC] Direct Ollama Request Error: ${e.message}`);
      event.sender.send('ollama-stream-error', { error: `Could not connect to Ollama: ${e.message}` });
      currentOllamaRequest = null;
    });

    currentOllamaRequest.write(postData);
    currentOllamaRequest.end();
  });

  ipcMain.on('ollama-stream-stop', () => {
    if (currentOllamaRequest) {
      console.log('[IPC] Aborting direct Ollama stream request...');
      currentOllamaRequest.destroy();
      currentOllamaRequest = null;
    }
  });

  // Local model streaming
  ipcMain.on('local-stream', (event, { model, messages }) => {
    console.log(`[IPC] Handling "local-stream" for model: ${model}`);

    if (currentLocalRequest) {
      currentLocalRequest.destroy();
    }

    const payload = { model, messages, stream: true };
    const postData = JSON.stringify(payload);

    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/local/chat/stream',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    currentLocalRequest = http.request(options, (res) => {
      res.on('data', (chunk) => {
        const chunkStr = chunk.toString();
        const jsonLines = chunkStr.split('\n').filter(line => line.trim() !== '');

        for (const line of jsonLines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.content) {
              event.sender.send('local-stream-chunk', { content: parsed.content });
            }
            if (parsed.done || parsed.error) {
              if (parsed.error) {
                event.sender.send('local-stream-error', { error: parsed.error });
              } else {
                console.log('[IPC] Local stream finished.');
                event.sender.send('local-stream-end');
              }
              currentLocalRequest = null;
            }
          } catch (e) {
            console.error('[IPC] Error parsing JSON chunk from local inference:', e, 'Chunk was:', line);
          }
        }
      });
      res.on('end', () => {
        if (currentLocalRequest) {
          console.log('[IPC] Local stream connection closed.');
          event.sender.send('local-stream-end');
          currentLocalRequest = null;
        }
      });
    });

    currentLocalRequest.on('error', (e) => {
      console.error(`[IPC] Local inference Request Error: ${e.message}`);
      event.sender.send('local-stream-error', { error: `Local inference error: ${e.message}` });
      currentLocalRequest = null;
    });

    currentLocalRequest.write(postData);
    currentLocalRequest.end();
  });

  ipcMain.on('local-stream-stop', () => {
    if (currentLocalRequest) {
      console.log('[IPC] Aborting local stream request...');
      currentLocalRequest.destroy();
      currentLocalRequest = null;
    }
  });

  // Add listener registration methods
  ipcMain.on('register-local-stream-listeners', (event) => {
    console.log('[IPC] Registering local stream listeners');
    // These are just placeholders - the actual listeners are registered above
    event.sender.send('local-stream-listeners-registered');
  });
}

module.exports = { register };