import React from "react";

export default function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="text-center relative z-10 flex flex-col items-center">
        <div className="relative w-16 h-16 flex items-center justify-center mb-6">
           <div className="absolute inset-0 rounded-full border-[3px] border-brand-primary/20"></div>
           <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-brand-primary animate-spin"></div>
           <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center">
             <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-pulse"></span>
           </div>
        </div>
        <h2 className="text-xl font-heading font-bold text-brand-dark tracking-tight mb-1">Loading</h2>
        <p className="text-brand-muted font-medium text-sm">Please wait a moment...</p>
      </div>
    </div>
  );
}
