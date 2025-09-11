// src/core/utils/chatFormatters.js
import toast from 'react-hot-toast';


export const formatChatAsText = (chat) => {
  return chat.messages.map(msg => {
    const sender = msg.role === 'user' ? '👤 You' : '🤖 AI';
    return `${sender}:\n${msg.content}\n`;
  }).join('\n');
};

export const formatChatAsMarkdown = (chat) => {
  return chat.messages.map(msg => {
    const sender = msg.role === 'user' ? '**You**' : '**AI**';
    return `${sender}:\n\n${msg.content}\n`;
  }).join('\n---\n');
};

export const copyToClipboard = (text) => {
  navigator.clipboard.writeText(text).then(() => {
    toast.success('Copied to clipboard!');
  }).catch(err => {
    console.error('Failed to copy: ', err);
    toast.error('Failed to copy');
  });
};


export const saveFile = (content, filename) => {
  if (window.electronAPI?.showSaveDialog) {
    window.electronAPI.showSaveDialog({
      title: 'Save Chat',
      defaultPath: filename,
      filters: [
        { name: 'Text Files', extensions: ['txt'] },
        { name: 'Markdown', extensions: ['md'] }
      ]
    }).then(result => {
      if (!result.canceled && result.filePath) {
        window.electronAPI.writeFile(result.filePath, content);
      }
    });
  } else {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
};