import React from "react";

interface PrimaryButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit" | "reset";
  // SPA-782: PostHog attributes (lib/posthog).
  phProps?: Record<string, string>;
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  onClick,
  className = "",
  type = "button",
  phProps,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      {...phProps}
      className={`
        ${className}
        py-4 px-6 shadow-md 
        font-bold text-lg lg:text-xl
      `}
    >
      {children}
    </button>
  );
};

export default PrimaryButton;
