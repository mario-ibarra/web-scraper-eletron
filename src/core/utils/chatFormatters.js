import toast from 'react-hot-toast';

export const formatChatAsText = (chat) => {
  if (!chat || !chat.messages) return '';
  return chat.messages.map(msg => {
    const sender = msg.role === 'user' ? '👤 You' : '🤖 AI';
    return `${sender}:\n${msg.content}\n`;
  }).join('\n----------------------------------------\n');
};

export const formatChatAsMarkdown = (chat) => {
  if (!chat || !chat.messages) return '';
  return chat.messages.map(msg => {
    const sender = msg.role === 'user' ? '**You**' : '**AI**';
    return `${sender}:\n\n${msg.content}\n`;
  }).join('\n___\n');
};

export const copyToClipboard = (text) => {
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    toast.success('Copied to clipboard!');
  }).catch(err => {
    console.error('Failed to copy: ', err);
    toast.error('Failed to copy to clipboard.');
  });
};

export const saveFile = (content, filename, filters) => {
  // Use Electron's native save dialog if available (in the main app)
  if (window.electronAPI?.showSaveDialog) {
    window.electronAPI.showSaveDialog({
      title: 'Save Chat As',
      defaultPath: filename,
      filters: filters || [{ name: 'All Files', extensions: ['*'] }]
    }).then(result => {
      if (!result.canceled && result.filePath) {
        window.electronAPI.writeFile(result.filePath, content)
          .then(() => toast.success('File saved successfully!'))
          .catch(err => toast.error(`Failed to save file: ${err.message}`));
      }
    });
  } else {
    // Fallback for running in a standard web browser
    console.warn("Electron API not found. Using browser download fallback.");
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloading file...');
  }
};