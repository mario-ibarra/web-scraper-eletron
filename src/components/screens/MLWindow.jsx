import React from 'react';

const MLWindow = () => {
  return (
    <div className="bg-gray-900 text-gray-100 border border-gray-700 rounded-lg shadow-lg p-6 max-w-md mx-auto mt-10">
      <h2 className="text-xl font-semibold text-green-400 mb-4">Machine Learning Console</h2>
      <div className="bg-gray-800 p-4 rounded-md">
        <p className="text-sm text-gray-300">
          Welcome to the MLWindow. Here you can monitor your models, tweak parameters, and visualize results.
        </p>
        <button className="mt-4 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded transition duration-200">
          Launch Model
        </button>
      </div>
    </div>
  );
};

export default MLWindow;