const http = require('http');

let currentOllamaRequest = null;
let currentLocalRequest = null;

function register(ipcMain) {
  // Ollama chat streaming
  ipcMain.on('ollama-stream', (event, { model, messages }) => {
    console.log(`[IPC] Handling "ollama-stream" for model: ${model}`);

    if (currentOllamaRequest) {
      console.log('[IPC] Aborting previous Ollama stream request.');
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
        // A single chunk can contain multiple JSON objects, so we split by newline
        const jsonLines = chunkStr.split('\n').filter(line => line.trim() !== '');

        for (const line of jsonLines) {
          try {
            const parsed = JSON.parse(line);

            // --- FIX START ---
            // The structure of the Ollama streaming response means we should handle
            // the 'done' signal separately from content chunks.

            // Case 1: The stream is finished.
            if (parsed.done) {
              console.log('[IPC] Ollama stream finished (done=true received).');
              event.sender.send('ollama-stream-end');
              currentOllamaRequest = null; // Clear the request reference
              return; // Stop processing this chunk further
            }

            // Case 2: There is content in the message.
            // We use `typeof parsed.message.content === 'string'` to safely handle
            // chunks where the content might be an empty string "".
            if (parsed.message && typeof parsed.message.content === 'string') {
              event.sender.send('ollama-stream-chunk', { content: parsed.message.content });
            }
            // --- FIX END ---

          } catch (e) {
            console.error('[IPC] Error parsing JSON chunk from Ollama:', e, 'Chunk was:', line);
          }
        }
      });
      res.on('end', () => {
        // This 'end' event is for the connection closing. We ensure the renderer is notified
        // if the stream ended without a 'done: true' message (e.g., due to an error).
        if (currentOllamaRequest) {
          console.log('[IPC] Ollama stream connection closed unexpectedly.');
          event.sender.send('ollama-stream-end');
          currentOllamaRequest = null;
        }
      });
    });

    currentOllamaRequest.on('error', (e) => {
      console.error(`[IPC] Ollama Request Error: ${e.message}`);
      event.sender.send('ollama-stream-error', { error: `Could not connect to Ollama: ${e.message}` });
      currentOllamaRequest = null;
    });

    currentOllamaRequest.write(postData);
    currentOllamaRequest.end();
  });

  ipcMain.on('ollama-stream-stop', () => {
    if (currentOllamaRequest) {
      console.log('[IPC] Aborting Ollama stream request...');
      currentOllamaRequest.destroy();
      currentOllamaRequest = null;
    }
  });

  // Local model streaming (This section remains unchanged, but is included for completeness)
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
}

module.exports = { register };