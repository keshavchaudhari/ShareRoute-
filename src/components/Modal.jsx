import React from "react";

export default function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity duration-300">
      <div className="bg-white rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.1)] border border-white max-w-md w-full mx-auto transform transition-all scale-100 opacity-100 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
        <div className="flex justify-between items-center p-6 border-b border-gray-100 relative z-10">
          <h2 className="text-xl font-heading font-bold text-brand-dark">Modal Title</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            ×
          </button>
        </div>
        <div className="p-6 relative z-10">
          {children}
        </div>
      </div>
    </div>
  );
}
