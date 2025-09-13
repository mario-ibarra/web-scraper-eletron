import React from 'react';
import jsPDF from 'jspdf';
import ChatInput from '@shared/components/common/ChatInput';
import {
  formatChatAsText,
  formatChatAsMarkdown,
  copyToClipboard,
  saveFile,
} from '@core/utils/chatFormatters';
import { useAppContext } from '@core/contexts/AppContext';
import ChatMessage from '@shared/components/common/ChatMessage';

const ChatPreview = ({ chat }) => {
  const { isStreaming, handleSendMessageToChat, handleStopStream } =
    useAppContext();

  if (!chat) return null;

  /* ---------- Export helpers ---------- */
  const handleExport = (format) => {
    const content = format === 'md' ? formatChatAsMarkdown(chat) : formatChatAsText(chat);
    const ext = format === 'md' ? 'md' : 'txt';
    const filename = `${chat.title?.replace(/[^a-z0-9]/gi, '-').toLowerCase() ||
      'chat'}-${Date.now()}.${ext}`;
    saveFile(content, filename);
  };

  const handleCopy = () => {
    copyToClipboard(formatChatAsText(chat));
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text(formatChatAsText(chat), 10, 10);
    doc.save(`${chat.title || 'chat'}.pdf`);
  };

  /* ---------- Render ---------- */
  return (
    <div className="mt-6 border-t border-gray-700 pt-4">
      <h3 className="text-md font-medium mb-2">Preview: {chat.title}</h3>

      {/* Messages */}
      <div className="max-h-64 overflow-y-auto bg-gray-800 p-4 rounded-md text-sm whitespace-pre-wrap mb-4 border border-gray-700">
        {chat.messages.map((msg, idx) => (
          <ChatMessage key={idx} role={msg.role} content={msg.content} />
        ))}
      </div>

      {/* Action buttons */}
      <div className="space-x-2 m-4">
        <button
          onClick={() => handleExport('txt')}
          className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-sm"
        >
          Export as TXT
        </button>
        <button
          onClick={handleExportPDF}
          className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-sm"
        >
          Export as PDF
        </button>
        <button
          onClick={() => handleExport('md')}
          className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-sm"
        >
          Export as MD
        </button>
        <button
          onClick={handleCopy}
          className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-sm"
        >
          Copy to Clipboard
        </button>
      </div>

      {/* Chat input (same as in the window) */}
      <ChatInput
        isThinking={isStreaming}
        onSubmit={(message) => handleSendMessageToChat(chat.id, message)}
        onStop={handleStopStream}
      />
    </div>
  );
};

export default ChatPreview;