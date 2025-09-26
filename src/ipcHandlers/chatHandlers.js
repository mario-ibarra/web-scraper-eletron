const http = require('http');

let currentOllamaRequest = null;
let currentLocalRequest = null;

function register(ipcMain) {
  // --- Ollama Chat Streaming ---
  ipcMain.on('ollama-stream', (event, { model, messages }) => {
    // Ollama logic... (truncated for brevity, ensure your full Ollama logic is here)
    const payload = { model, messages, stream: true };
    const postData = JSON.stringify(payload);
    const options = { hostname: '127.0.0.1', port: 11434, path: '/api/chat', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(postData) } };
    currentOllamaRequest = http.request(options, /* ... your ollama callback ... */);
    currentOllamaRequest.on('error', (e) => { event.sender.send('ollama-stream-error', { error: `Ollama connection error: ${e.message}` }); });
    currentOllamaRequest.write(postData);
    currentOllamaRequest.end();
  });

  ipcMain.on('ollama-stream-stop', () => { if (currentOllamaRequest) { currentOllamaRequest.destroy(); currentOllamaRequest = null; } });

  function checkServerReachable() {
    return new Promise((resolve) => {
      const http = require('http');

      const options = {
        hostname: '127.0.0.1',
        port: 5000,
        path: '/health',
        method: 'GET',
        timeout: 1000
      };

      const req = http.request(options, (res) => {
        resolve(res.statusCode === 200);
      });

      req.on('error', () => resolve(false));
      req.setTimeout(1000, () => {
        req.destroy();
        resolve(false);
      });

      req.end();
    });
  }


  // --- Local Model Streaming ---
  ipcMain.on('local-stream', async (event, { model, messages }) => {
    console.log(`[IPC] CORRECT HANDLER: Handling "local-stream" for model: ${model}`);

    // Check if server is reachable before attempting the request
    const serverReachable = await checkServerReachable();
    if (!serverReachable) {
      console.error('[IPC] Local inference server is not reachable');
      event.sender.send('local-stream-error', { error: 'Local inference server is not ready. Please restart the application.' });
      return;
    }

    if (currentLocalRequest) { currentLocalRequest.destroy(); }

    const payload = { model, messages, stream: true };
    const postData = JSON.stringify(payload);
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/local/chat/stream',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    // Update the data handling part in your local-stream handler:
    currentLocalRequest = http.request(options, (res) => {
      console.log(`[IPC] Local stream request received response with status: ${res.statusCode}`);
      console.log(`[IPC] Response headers:`, res.headers);

      res.on('data', (chunk) => {
        console.log(`[IPC] Raw response chunk:`, chunk.toString());
        const jsonLines = chunk.toString().split('\n').filter(line => line.trim() !== '');
        for (const line of jsonLines) {
          if (line.trim()) {
            try {
              const parsed = JSON.parse(line);
              console.log(`[IPC] Parsed chunk:`, parsed);
              if (parsed.error) {
                event.sender.send('local-stream-error', { error: parsed.error });
              }
              else if (parsed.done) {
                console.log('[IPC] Local stream completed');
                event.sender.send('local-stream-end');
                currentLocalRequest = null;
              }
              else if (parsed.content) {
                event.sender.send('local-stream-chunk', { content: parsed.content });
              }
            } catch (e) {
              console.error('[IPC] Error parsing local chunk:', e, 'Raw line:', line);
            }
          }
        }
      });

      res.on('end', () => {
        if (currentLocalRequest) {
          console.log('[IPC] Local stream ended');
          event.sender.send('local-stream-end');
          currentLocalRequest = null;
        }
      });
    });

    currentLocalRequest.on('error', (e) => {
      console.error('[IPC] Local stream error:', e);
      event.sender.send('local-stream-error', { error: `Local inference error: ${e.message}` });
      currentLocalRequest = null;
    });

    console.log('[IPC] Sending local stream request to Python backend...');
    currentLocalRequest.write(postData);
    currentLocalRequest.end();
  });
}

module.exports = { register };