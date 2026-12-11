"use client";

import type { FormStep } from "./interfaces";

const STEP_ORDER: FormStep[] = [
  "contact",
  "product",
  "company",
  "calendar",
  "success",
];

type AnimatedStepperProps = Readonly<{
  currentStep: number;
  totalSteps: number;
  setCurrentStep: (step: FormStep) => void;
}>;

function stepClass(isActive: boolean, isCompleted: boolean) {
  if (isActive) return "border-accentOne bg-accentOne text-base";
  if (isCompleted) return "border-accentOne text-neutralOne";
  return "border-text/30 text-text/50";
}

export default function AnimatedStepper(props: AnimatedStepperProps) {
  return (
    <div className="flex items-center justify-center">
      {Array.from({ length: props.totalSteps }).map((_, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === props.currentStep + 1;
        const isCompleted = stepNumber < props.currentStep + 1;
        const isDisabled =
          STEP_ORDER[props.currentStep] === "success" || index >= props.currentStep;

        return (
          <div key={stepNumber} className="flex items-center">
            <button
              type="button"
              onClick={() => {
                if (STEP_ORDER[props.currentStep] === "success") return;
                if (index >= props.currentStep) return;
                props.setCurrentStep(STEP_ORDER[index]);
              }}
              disabled={isDisabled}
              aria-current={isActive ? "step" : undefined}
              className={`flex size-9 items-center justify-center border-2 text-smalltext font-semibold transition-transform duration-500 disabled:opacity-100 ${stepClass(isActive, isCompleted)} ${isActive ? "rotate-12" : ""}`}
            >
              {stepNumber}
            </button>

            {stepNumber < props.totalSteps && (
              <div
                className={`mx-2 h-px w-6 sm:w-10 ${isCompleted ? "bg-accentOne" : "bg-text/20"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function MobileStepper(props: AnimatedStepperProps) {
  return <AnimatedStepper {...props} />;
}
