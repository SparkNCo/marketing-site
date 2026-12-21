"use client";

import type { FormStep } from "./interfaces";
import { FORM_STEPS } from "./formPage";
import { phAttrs } from "../../lib/posthog";

type AnimatedStepperProps = Readonly<{
  currentStep: number;
  totalSteps: number;
  setCurrentStep: (step: FormStep) => void;
}>;

function stepClass(isActive: boolean, isCompleted: boolean) {
  if (isActive) return "border-accentThree bg-accentThree text-neutralOne";
  if (isCompleted) return "border-accentOne text-accentOne";
  return "border-text/75 text-text/75";
}

export default function AnimatedStepper(props: AnimatedStepperProps) {
  return (
    <div className="flex items-center justify-center">
      {Array.from({ length: props.totalSteps }).map((_, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === props.currentStep + 1;
        const isCompleted = stepNumber < props.currentStep + 1;
        const isDisabled =
          FORM_STEPS[props.currentStep] === "success" || index >= props.currentStep;

        return (
          <div key={stepNumber} className="flex items-center">
            <button
              type="button"
              onClick={() => {
                if (FORM_STEPS[props.currentStep] === "success") return;
                if (index >= props.currentStep) return;
                props.setCurrentStep(FORM_STEPS[index]);
              }}
              disabled={isDisabled}
              aria-current={isActive ? "step" : undefined}
              {...phAttrs(`landing-stepper-${FORM_STEPS[index]}`, String(stepNumber), FORM_STEPS[props.currentStep])}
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
