// src/components/chats/ChatHeader.jsx
// (This path might be different based on your project structure, adjust if needed)

import React from 'react';
import ModelSelector from '../common/ModelSelector';

/**
 * The header for the chat window. It receives all model-related data as props
 * and passes them down to the ModelSelector component.
 *
 * @param {object} props
 * @param {string} props.selectedModel - The currently selected model name.
 * @param {function(string): void} props.onModelChange - Callback for when the model changes.
 * @param {Array<object>} props.models - The list of available models.
 * @param {boolean} props.loading - Is the model list currently loading?
 * @param {string|null} props.error - Any error message from fetching models.
 */
function ChatHeader({ selectedModel, onModelChange, models, loading, error }) {

  // Note: The useEffect to set the default model has been removed.
  // This logic belongs in the parent component (App.jsx or AgentChatWindow.jsx)
  // when a *new chat* is created, not every time the header renders.
  // Your App.jsx already does this correctly in `handleNewChat`.

  return (
    <div className="flex items-center justify-between w-full">
      <h2 className="text-lg font-semibold text-gray-200 truncate">
        AI Assistant
      </h2>

      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-400">Model:</span>
        <ModelSelector
          selectedModel={selectedModel}
          onModelChange={onModelChange}
          models={models}
          loading={loading}
          error={error}
        />
      </div>
    </div>
  );
}

export default ChatHeader;