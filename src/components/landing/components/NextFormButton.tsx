"use client";

export const backButtonClass =
  "border-2 border-foreground px-6 py-3 text-smalltext font-semibold text-foreground transition-colors hover:border-primary hover:text-primary";

export const continueButtonClass =
  "inline-flex items-center gap-2 bg-primary px-6 py-3 text-smalltext font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-50";

type NextButtonProps = {
  onClick: () => void;
  onBack?: () => void;
  disabled?: boolean;
  loading?: boolean;
  wrapperClassName?: string;
  buttonClassName?: string;
  text?: string;
};

export function NextButton({
  onClick,
  onBack,
  disabled,
  loading,
  wrapperClassName = "",
  buttonClassName = "",
  text = "Continue",
}: Readonly<NextButtonProps>) {
  return (
    <div className={`flex w-full items-center gap-4 ${wrapperClassName}`}>
      {onBack && (
        <button type="button" onClick={onBack} className={backButtonClass}>
          Back
        </button>
      )}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        className={`${continueButtonClass} ml-auto ${buttonClassName}`}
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
