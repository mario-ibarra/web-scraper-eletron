import React from 'react';
import { DocumentArrowDownIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';
import { formatChatAsText, formatChatAsMarkdown, copyToClipboard, saveFile } from '@core/utils/chatFormatters';

/**
 * A reusable bar of action buttons for copying and exporting a chat.
 * @param {{ chat: object | null }} props
 */
const ChatActionsBar = ({ chat }) => {
  const isDisabled = !chat;

  const handleCopy = () => {
    if (isDisabled) return;
    const textContent = formatChatAsText(chat);
    copyToClipboard(textContent);
  };

  const handleExport = (format) => {
    if (isDisabled) return;

    let content = '';
    let extension = '';
    let filters = [];

    const filename = chat.title ? chat.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() : 'chat_export';

    if (format === 'Markdown') {
      content = formatChatAsMarkdown(chat);
      extension = 'md';
      filters = [{ name: 'Markdown', extensions: ['md'] }];
    } else if (format === 'TXT') {
      content = formatChatAsText(chat);
      extension = 'txt';
      filters = [{ name: 'Text Files', extensions: ['txt'] }];
    } else if (format === 'PDF') {
      // PDF generation is complex and requires a library like jsPDF.
      // We can add this later. For now, we'll just show an alert.
      alert('PDF export is not yet implemented.');
      return;
    }

    saveFile(content, `${filename}.${extension}`, filters);
  };

  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-gray-400 mr-auto">Actions:</p>
      <button
        onClick={handleCopy}
        disabled={isDisabled}
        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ClipboardDocumentIcon className="h-4 w-4" />
        Copy
      </button>
      <div className="h-5 w-px bg-gray-600" /> {/* Visual separator */}
      <p className="text-sm text-gray-400">Export as:</p>
      <button
        onClick={() => handleExport('Markdown')}
        disabled={isDisabled}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <DocumentArrowDownIcon className="h-4 w-4" />
        MD
      </button>
      <button
        onClick={() => handleExport('TXT')}
        disabled={isDisabled}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <DocumentArrowDownIcon className="h-4 w-4" />
        TXT
      </button>
      <button
        onClick={() => handleExport('PDF')}
        disabled={isDisabled}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <DocumentArrowDownIcon className="h-4 w-4" />
        PDF
      </button>
    </div>
  );
};

export default ChatActionsBar;