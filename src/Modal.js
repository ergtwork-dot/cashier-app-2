
import React from 'react';

const Modal = ({ title, message, buttonText, onClose, onConfirm }) => {
  return (
    <div id="customModal" className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
      <div className="bg-white p-6 rounded-xl shadow-2xl max-w-xs w-full transform scale-100 opacity-100">
        <h3 id="modalTitle" className="text-xl font-bold text-slate-800 mb-3">{title}</h3>
        <p id="modalMessage" className="text-slate-600 mb-4">{message}</p>
        <div id="modalActions" className="flex justify-end space-x-3">
          {onConfirm && (
            <button onClick={onClose} className="px-4 py-2 rounded-lg font-semibold text-slate-600 hover:bg-slate-100 active:scale-[0.98]">
              Cancel
            </button>
          )}
          <button onClick={onConfirm ? () => { onConfirm(); onClose(); } : onClose} className={`px-4 py-2 rounded-lg font-semibold transition ${onConfirm ? 'bg-red-600 text-white hover:bg-red-700 active:scale-[0.98]' : 'bg-primary text-white hover:bg-blue-700 w-full active:scale-[0.98]'}`}>
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
