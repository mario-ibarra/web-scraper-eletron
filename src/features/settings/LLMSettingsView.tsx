// src/shared/components/layout/SettingsSidebarRight.tsx
import React, { useState } from 'react';
import { XMarkIcon, CogIcon, KeyIcon, ArrowsPointingOutIcon } from '@heroicons/react/24/outline';
import { useAppContext } from '@/core/contexts/AppContext';

interface SettingsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsSidebarRight: React.FC<SettingsSidebarProps> = ({ isOpen, onClose }) => {
  const {
    selectedModel,
    setSelectedModel,
    models,
    modelSource,
    setModelSource,
    currentChat
  } = useAppContext();

  const [temperature, setTemperature] = useState<number>(0.7);
  const [contextLength, setContextLength] = useState<number>(2048);
  const [apiKeys, setApiKeys] = useState<Array<{ name: string, value: string }>>([
    { name: 'Google API Key', value: '' },
    { name: 'OpenAI API Key', value: '' }
  ]);
  const [newKeyName, setNewKeyName] = useState<string>('');
  const [isEditingKey, setIsEditingKey] = useState<{ [key: number]: boolean }>({});

  // Handle model change
  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
  };

  // Add new API key field
  const addApiKeyField = () => {
    if (newKeyName.trim()) {
      setApiKeys([...apiKeys, { name: newKeyName.trim(), value: '' }]);
      setNewKeyName('');
    }
  };

  // Update API key value
  const updateApiKey = (index: number, value: string) => {
    const updatedKeys = [...apiKeys];
    updatedKeys[index].value = value;
    setApiKeys(updatedKeys);
  };

  // Update API key name
  const updateKeyName = (index: number, name: string) => {
    const updatedKeys = [...apiKeys];
    updatedKeys[index].name = name;
    setApiKeys(updatedKeys);
  };

  // Remove API key field
  const removeApiKeyField = (index: number) => {
    const updatedKeys = apiKeys.filter((_, i) => i !== index);
    setApiKeys(updatedKeys);
  };

  // Toggle key visibility
  const toggleKeyVisibility = (index: number) => {
    setIsEditingKey(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  // Save settings
  const saveSettings = () => {
    console.log('Saving settings:', { temperature, contextLength, apiKeys });
    // Add your save logic here (localStorage, config file, etc.)
  };

  if (!isOpen) return null;

  return (
   
    
  
    <div className="fixed inset-y-0 right-0 w-80 bg-gray-900 border-l border-gray-700 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h2 className="text-lg font-semibold text-white">Settings</h2>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-gray-700 transition-colors"
        >
          <XMarkIcon className="h-5 w-5 text-white" />
        </button>
      </div>

      <div className="p-4 bg-gray-700 text-white">
        <h1>LLM Settings View</h1>
        <button onClick={onClose}>Close</button>
      </div>


      {/* Sidebar Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Model Selection */}
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">Model</h3>
          <select
            value={selectedModel || ''}
            onChange={(e) => handleModelChange(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select a model</option>
            {models.map((model, index) => (
              <option key={model.id || index} value={model.id}>
                {model.name}
              </option>
              
            ))}

          </select>
        </div>

        {/* Model Parameters */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-gray-300">Model Parameters</h3>

          {/* Temperature */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Temperature: {temperature}</label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Precise</span>
              <span>Creative</span>
            </div>
          </div>

          {/* Context Length */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Context Length: {contextLength}</label>
            <input
              type="range"
              min="512"
              max="32768"
              step="512"
              value={contextLength}
              onChange={(e) => setContextLength(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>512</span>
              <span>32K</span>
            </div>
          </div>
        </div>

        {/* API Keys Section */}
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">API Keys</h3>

          {/* API Key Fields */}
          <div className="space-y-3">
            {apiKeys.map((key, index) => (
              <div key={index} className="bg-gray-800 rounded-md p-3">
                <div className="flex items-center justify-between mb-2">
                  <input
                    type="text"
                    value={key.name}
                    onChange={(e) => updateKeyName(index, e.target.value)}
                    placeholder="Key name (e.g., Google API Key)"
                    className="bg-gray-700 text-white text-sm rounded px-2 py-1 w-full focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => removeApiKeyField(index)}
                    className="ml-2 p-1 text-red-400 hover:text-red-300 transition-colors"
                    title="Remove key"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type={isEditingKey[index] ? "text" : "password"}
                    value={key.value}
                    onChange={(e) => updateApiKey(index, e.target.value)}
                    placeholder={`Enter ${key.name}`}
                    className="flex-1 bg-gray-700 text-white text-sm rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => toggleKeyVisibility(index)}
                    className="p-1 text-gray-400 hover:text-white transition-colors"
                    title={isEditingKey[index] ? "Hide key" : "Show key"}
                  >
                    {isEditingKey[index] ? (
                      <ArrowsPointingOutIcon className="h-4 w-4" />
                    ) : (
                      <KeyIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Key Field */}
          <div className="flex items-center mt-3">
            <input
              type="text"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="Add new key name (e.g., Hugging Face Token)"
              className="flex-1 bg-gray-800 border border-gray-700 rounded-l-md px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={addApiKeyField}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-r-md transition-colors"
            >
              Add
            </button>
          </div>
        </div>

        {/* Agents Section */}
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">Agents</h3>
          <div className="bg-gray-800 rounded-md p-3">
            <p className="text-xs text-gray-400 mb-2">Configure agent behavior and parameters</p>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 px-4 rounded transition-colors">
              Configure Agents
            </button>
          </div>
        </div>

        {/* ML Section */}
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">Machine Learning</h3>
          <div className="bg-gray-800 rounded-md p-3">
            <p className="text-xs text-gray-400 mb-2">Configure ML model parameters and training settings</p>
            <button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm py-2 px-4 rounded transition-colors">
              Configure ML
            </button>
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={saveSettings}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md transition-colors"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
};

export default SettingsSidebarRight;