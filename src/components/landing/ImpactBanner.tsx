import { X } from "lucide-react";
import React from "react";

const ImpactBanner: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const handleClick = () => {
    globalThis.location.href = "/impact";
  };

  return (
    <div className="relative w-full bg-base text-text">
      <button
        type="button"
        onClick={handleClick}
        className="block w-full cursor-pointer border-none bg-transparent px-12 py-2.5 text-center text-body !font-normal text-text transition-opacity hover:opacity-80"
      >
        We're accepting 2 more teams for our subsidized software development program, Social Contracts. Click here to see if you qualify.
      </button>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={onClose}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-text transition-opacity hover:opacity-70"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
};

export default ImpactBanner;
