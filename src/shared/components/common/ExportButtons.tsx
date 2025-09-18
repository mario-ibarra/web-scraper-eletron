// src/shared/components/common/ExportButtons.tsx
/* ───────────────────────────────────────────────────────────────────────────────
 * ExportButtons – a reusable component that offers Copy / MD / TXT / PDF
 * export actions
 * ─────────────────────────────────────────────────────────────────────────────── */

import React from 'react';
import {
  ClipboardDocumentIcon,
  DocumentArrowDownIcon,
} from '@heroicons/react/24/outline';
import {
  formatChatAsText,
  formatChatAsMarkdown,
  copyToClipboard,
  exportChatAsPDF,           // ← NEW
} from '@/core/utils/chatFormatters';

// Define message structure
interface Message {
  role: string;
  content: string;
  images?: string[];
}

// Define chat structure
interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt?: string;
  updatedAt?: string;
}

// Define component props
interface ExportButtonsProps {
  selectedChat: Chat | null;
}

const ExportButtons: React.FC<ExportButtonsProps> = ({ selectedChat }) => {
  /* ---------------------------------------------------------------------------
   * Copy chat to clipboard
   * --------------------------------------------------------------------------- */
  const handleCopy = () => {
    if (!selectedChat || !selectedChat.messages || selectedChat.messages.length === 0) return;

    const chatContent = selectedChat.messages
      .map(
        (msg) =>
          `${msg.role === 'user' ? '👤 You' : '🤖 AI'}:\n${msg.content}`
      )
      .join('\n\n---\n\n');
    copyToClipboard(chatContent);
  };

  /* ---------------------------------------------------------------------------
   * Export to file (Markdown / TXT)
   * --------------------------------------------------------------------------- */
  const handleExport = (format: 'Markdown' | 'TXT' | 'PDF') => {
    if (!selectedChat) return;

    let content: string;
    let filename: string;

    switch (format) {
      case 'Markdown':
        content = formatChatAsMarkdown(selectedChat);
        filename = `${selectedChat.title}.md`;
        break;
      case 'TXT':
        content = formatChatAsText(selectedChat);
        filename = `${selectedChat.title}.txt`;
        break;
      case 'PDF':
        exportChatAsPDF(selectedChat);   // ← NEW
        return; // The helper already saves the file
      default:
        return;
    }

    // Generic text file download (used for MD/TXT)
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* --------------------------------------------------------------------------- */

  return (
    <div className="flex-shrink-0 py-2 flex items-center gap-3">
      <p className="text-sm text-gray-400 mr-auto">Export as:</p>

      {/* Copy */}
      <button
        onClick={handleCopy}
        disabled={!selectedChat}
        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ClipboardDocumentIcon className="h-4 w-4" />
        Copy
      </button>

      <div className="h-5 w-px bg-gray-600" />

      {/* MD */}
      <button
        onClick={() => handleExport('Markdown')}
        disabled={!selectedChat}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <DocumentArrowDownIcon className="h-4 w-4" />
        MD
      </button>

      {/* TXT */}
      <button
        onClick={() => handleExport('TXT')}
        disabled={!selectedChat}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <DocumentArrowDownIcon className="h-4 w-4" />
        TXT
      </button>

      {/* PDF */}
      <button
        onClick={() => handleExport('PDF')}
        disabled={!selectedChat}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <DocumentArrowDownIcon className="h-4 w-4" />
        PDF
      </button>
    </div>
  );
};

export default ExportButtons;