// src/shared/components/common/ChatInputToolbar.tsx
import React from 'react';
import { PaperClipIcon, SpeakerWaveIcon, StopIcon } from '@heroicons/react/24/solid';

// Define component props
interface ChatInputToolbarProps {
  // Props for the "Listen" feature
  onListenClick: () => void;
  isSpeaking: boolean;
  canListen: boolean;
  // Props for the "Upload Image" feature
  onImageUpload: () => void;
  showImageUpload?: boolean; // Default to false so it's opt-in
}

const ChatInputToolbar: React.FC<ChatInputToolbarProps> = ({
  // Props for the "Listen" feature
  onListenClick,
  isSpeaking,
  canListen,
  // Props for the "Upload Image" feature
  onImageUpload,
  showImageUpload = false, // Default to false so it's opt-in
}) => {
  return (
    <div className="flex items-center gap-3 mb-2">
      {/* Conditionally render the image upload button */}
      {showImageUpload && (
        <button
          onClick={onImageUpload}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-300 bg-gray-700/50 rounded-md hover:bg-gray-700"
          title="Attach an image"
        >
          <PaperClipIcon className="h-4 w-4" />
          Attach Image
        </button>
      )}

      {/* Render the listen/stop button */}
      <button
        onClick={onListenClick}
        disabled={!canListen}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-300 bg-gray-700/50 rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        title={isSpeaking ? 'Stop listening' : 'Listen to last response'}
      >
        {isSpeaking ? (
          <>
            <StopIcon className="h-4 w-4 text-red-500" />
            Stop
          </>
        ) : (
          <>
            <SpeakerWaveIcon className="h-4 w-4" />
            Listen
          </>
        )}
      </button>
    </div>
  );
};

export default ChatInputToolbar;