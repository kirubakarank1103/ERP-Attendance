import React from "react";

const LoadingSpinner = ({ size = "md", text = "" }) => {
  const sizes = {
    sm: "w-5 h-5 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className={`relative ${sizes[size]}`}>
        <div
          className={`absolute inset-0 rounded-full border-primary-100 ${sizes[size].split(" ").slice(1).join(" ")}`}
        />
        <div
          className={`absolute inset-0 rounded-full border-primary-500 border-t-transparent animate-spin ${sizes[size].split(" ").slice(1).join(" ")}`}
        />
      </div>
      {text && <p className="text-sm text-slate-500">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
