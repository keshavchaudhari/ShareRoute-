import React from "react";

export default function Loader() {
  return (
    <div className="flex justify-center items-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-[3px] border-brand-bg border-t-brand-primary"></div>
    </div>
  );
}
