
import React from 'react';

const UploadProgress = ({ progress, status }) => {
  return (
    <div id="uploadProgressOverlay"
         className="fixed inset-0 bg-gray-900 bg-opacity-80 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-6 transition-opacity duration-300">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-2xl p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Uploading Data Batch...</h3>

        <div className="w-full bg-slate-200 rounded-full h-3 mb-2">
          <div id="progressBar" className="bg-purple-600 h-3 rounded-full" style={{ width: `${progress}%` }}></div>
        </div>

        <p className="flex justify-between items-center text-sm font-medium">
          <span id="progressText" className="text-purple-600">{progress}%</span>
          <span id="progressStatus" className="text-slate-500">{status}</span>
        </p>

        <p className="text-xs text-slate-400 mt-3">Please keep this window open until upload is complete.</p>
      </div>
    </div>
  );
};

export default UploadProgress;
