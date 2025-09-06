// src/shared/components/common/Message.jsx
import React, { useState } from 'react';
import { ClipboardIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const Message = ({
  message,
  onRegenerate,
  isLast = false,
  showActions = true
}) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderContent = () => {
    if (message.role === 'assistant') {
      return (
        <div className="prose prose-invert max-w-none">
          {message.content.split('\n').map((paragraph, i) => (
            <p key={i} className="mb-2">{paragraph}</p>
          ))}
        </div>
      );
    }

    return (
      <div className="whitespace-pre-wrap break-words">
        {message.content}
      </div>
    );
  };

  return (
    <div className={`flex gap-3 p-4 ${message.role === 'user' ? 'bg-gray-800' : 'bg-gray-900'} rounded-lg mb-4`}>
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
        {message.role === 'user' ? (
          <span className="text-white font-bold">Y</span>
        ) : (
          <span className="text-white font-bold">AI</span>
        )}
      </div>

      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-semibold">
            {message.role === 'user' ? 'You' : 'AI Assistant'}
          </span>
          <span className="text-xs text-gray-500">
            {new Date(message.timestamp || Date.now()).toLocaleTimeString()}
          </span>
        </div>

        <div className="text-white">
          {renderContent()}
        </div>

        {showActions && message.role === 'assistant' && (
          <div className="flex gap-2 mt-3">
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
            >
              <ClipboardIcon className="h-4 w-4" />
              {copied ? 'Copied!' : 'Copy'}
            </button>

            {onRegenerate && isLast && (
              <button
                onClick={() => onRegenerate(message)}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
              >
                <ArrowPathIcon className="h-4 w-4" />
                Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;