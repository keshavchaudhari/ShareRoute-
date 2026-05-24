import React from "react";

export default function Toast({ message, type = "success", onClose }) {
  const isSuccess = type === "success";
  const isError = type === "error";
  
  const bgColor = isSuccess ? "bg-green-50" : isError ? "bg-red-50" : "bg-blue-50";
  const borderColor = isSuccess ? "border-green-200" : isError ? "border-red-200" : "border-blue-200";
  const textColor = isSuccess ? "text-green-800" : isError ? "text-red-800" : "text-blue-800";
  const iconBg = isSuccess ? "bg-green-500" : isError ? "bg-red-500" : "bg-blue-500";

  return (
    <div className={`fixed bottom-6 right-6 ${bgColor} ${borderColor} border ${textColor} px-5 py-4 rounded-2xl shadow-[0_10px_25px_rgba(0,0,0,0.05)] flex items-center gap-3 transition-all transform hover:-translate-y-1 max-w-md z-50`}>
      <span className={`w-2 h-2 rounded-full ${iconBg} inline-block flex-shrink-0`}></span>
      <span className="font-semibold text-sm mr-4">{message}</span>
      <button onClick={onClose} className={`w-6 h-6 flex items-center justify-center rounded-full hover:bg-black/5 transition-colors ml-auto flex-shrink-0`}>
        ×
      </button>
    </div>
  );
}
