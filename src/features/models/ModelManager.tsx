// src/features/models/ModelManager.tsx
import React, { useEffect } from 'react';
import { useModelStore } from './modelStore';
import ModelCard from './ModelCard';
import ModelDownloadModal from './ModelDownloadModal';

const ModelManager: React.FC = () => {
  const { models, loading, initialized, initialize } = useModelStore();

  useEffect(() => {
    if (!initialized) {
      initialize();
    }
  }, [initialized, initialize]);

  if (loading && !initialized) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-100">Model Management</h1>
        <p className="text-gray-400 mt-2">
          Manage your local AI models. Download new models or remove existing ones.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map((model) => (
          <ModelCard key={model.id} model={model} />
        ))}
      </div>

      {models.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-200 mb-2">No models found</h3>
          <p className="text-gray-400 mb-4">
            Download your first model to get started with local AI inference.
          </p>
          <ModelDownloadModal />
        </div>
      )}
    </div>
  );
};

export default ModelManager;