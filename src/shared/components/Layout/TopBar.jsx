import React from 'react';
import { CogIcon } from '@heroicons/react/24/outline';
import ModelSelector from '@shared/components/common/ModelSelector'
// You would also import your ModelSelector here
// import ModelSelector from '@shared/components/common/ModelSelector';

const TopBar = ({ onOpenSettings }) => {
  return (
    <div className="flex-shrink-0 flex items-center justify-between p-2 bg-gray-800 border-b border-gray-700">
      {/* Left side can be for breadcrumbs or chat title if you want */}
      <div className="text-sm font-semibold">
        {/* Placeholder for a title */}
      </div>

      {/* Right side for controls */}
      <div className="flex items-center gap-4">
        {/* <ModelSelector /> */}
        <div className="px-4 py-1 text-sm bg-gray-700 rounded">
          <ModelSelector />
        </div>

        <button
          onClick={onOpenSettings}
          className="p-2 text-gray-400 hover:text-white"
          aria-label="Settings"
        >
          <CogIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default TopBar;