"use client";

import { phAttrs } from "../../../lib/posthog";

export const backButtonClass =
  "border-2 border-text px-6 py-3 text-smalltext font-semibold text-text transition-colors hover:border-accentOne hover:text-neutralOne";

export const continueButtonClass =
  "inline-flex items-center gap-2 bg-accentThree px-6 py-3 text-smalltext font-bold text-neutralOne transition-opacity hover:opacity-90 disabled:opacity-50";

type NextButtonProps = {
  onClick: () => void;
  onBack?: () => void;
  disabled?: boolean;
  loading?: boolean;
  wrapperClassName?: string;
  buttonClassName?: string;
  text?: string;
  // SPA-782: the step it's in and the start of its ids, for PostHog.
  phStep?: string;
  phId?: string;
};

export function NextButton({
  onClick,
  onBack,
  disabled,
  loading,
  wrapperClassName = "",
  buttonClassName = "",
  text = "Continue",
  phStep,
  phId,
}: Readonly<NextButtonProps>) {
  const ph = (suffix: string, action: string) => (phStep && phId ? phAttrs(`${phId}-${suffix}`, action, phStep) : {});
  return (
    <div className={`flex w-full items-center gap-4 ${wrapperClassName}`}>
      {onBack && (
        <button type="button" onClick={onBack} className={backButtonClass} {...ph("back", "Back")}>
          Back
        </button>
      )}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        className={`${continueButtonClass} ml-auto ${buttonClassName}`}
        {...ph("continue", text)}
      >
        {loading ? (
          <>
            <span className="size-4 animate-spin border-2 border-current border-t-transparent" />
            <span>Loading...</span>
          </>
        ) : (
          text
        )}
      </button>
    </div>
  );
}
