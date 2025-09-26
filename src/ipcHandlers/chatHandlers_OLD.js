const http = require('http');

let currentOllamaRequest = null;
let currentLocalRequest = null;

function register(ipcMain) {
  // --- Ollama Chat Streaming (This part is fine) ---
  ipcMain.on('ollama-stream', (event, { model, messages }) => {
    console.log(`[IPC] Handling "ollama-stream" for model: ${model}`);
    if (currentOllamaRequest) {
      currentOllamaRequest.destroy();
    }
    // ... (rest of Ollama logic is correct)
    const payload = { model, messages, stream: true };
    const postData = JSON.stringify(payload);
    const options = { hostname: '127.0.0.1', port: 11434, path: '/api/chat', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(postData) } };
    currentOllamaRequest = http.request(options, (res) => {
      res.on('data', (chunk) => {
        const jsonLines = chunk.toString().split('\n').filter(line => line.trim() !== '');
        for (const line of jsonLines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.done) {
              event.sender.send('ollama-stream-end');
              currentOllamaRequest = null;
              return;
            }
            if (parsed.message && typeof parsed.message.content === 'string') {
              event.sender.send('ollama-stream-chunk', { content: parsed.message.content });
            }
          } catch (e) { console.error('[IPC] Error parsing JSON chunk from Ollama:', e, 'Chunk was:', line); }
        }
      });
      res.on('end', () => {
        if (currentOllamaRequest) { event.sender.send('ollama-stream-end'); currentOllamaRequest = null; }
      });
    });
    currentOllamaRequest.on('error', (e) => {
      event.sender.send('ollama-stream-error', { error: `Could not connect to Ollama: ${e.message}` });
      currentOllamaRequest = null;
    });
    currentOllamaRequest.write(postData);
    currentOllamaRequest.end();
  });

  ipcMain.on('ollama-stream-stop', () => {
    if (currentOllamaRequest) { currentOllamaRequest.destroy(); currentOllamaRequest = null; }
  });


  // --- Local Model Streaming (THE FIX IS HERE) ---
  ipcMain.on('local-stream', (event, { model, messages }) => {
    console.log(`[IPC] Handling "local-stream" for model: ${model}`);

    if (currentLocalRequest) {
      currentLocalRequest.destroy();
    }

    const payload = { model, messages, stream: true };
    const postData = JSON.stringify(payload);

    const options = {
      hostname: '127.0.0.1',
      port: 5000, // Make sure this is the port your Python server is running on
      path: '/api/local/chat/stream',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    // The request object that actually talks to Python
    currentLocalRequest = http.request(options, (res) => {
      res.on('data', (chunk) => {
        const chunkStr = chunk.toString();
        const jsonLines = chunkStr.split('\n').filter(line => line.trim() !== '');

        for (const line of jsonLines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.error) {
              console.error('[IPC] Received error from local backend:', parsed.error);
              event.sender.send('local-stream-error', { error: parsed.error });
            } else if (parsed.done) {
              console.log('[IPC] Local stream finished.');
              event.sender.send('local-stream-end');
              currentLocalRequest = null;
            } else if (parsed.content) {
              event.sender.send('local-stream-chunk', { content: parsed.content });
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

    // Send the data to the Python server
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
}

module.exports = { register };