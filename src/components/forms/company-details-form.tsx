import BuildScaleToggle from "../landing/components/BuildScaleComponent";
import { NextButton } from "../landing/components/NextFormButton";
import { Slider } from "../ui/slider2";
import type { FormStep } from "../utils/interfaces";

export type CompanyDetailsFormProps = Readonly<{
  currentStep: string;
  setCurrentStep: (step: FormStep) => void;
  budgetRange: readonly [number, number];
  setBudgetRange: (v: readonly [number, number]) => void;
  timelineRange: readonly [number, number];
  setTimelineRange: (v: readonly [number, number]) => void;
  setBuildScale: (value: "build" | "scale") => void;
}>;

export function CompanyDetailsForm({
  currentStep,
  setCurrentStep,
  budgetRange,
  setBudgetRange,
  timelineRange,
  setTimelineRange,
  setBuildScale,
}: CompanyDetailsFormProps) {
  return (
    <form className="space-y-10 font-body">
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-primary">Project targets</p>
        <h1 className="text-heading1 font-bold leading-tight text-foreground md:text-[48px]">
          Set project targets
        </h1>
        <p className="text-body text-foreground/85">
          Tell us whether you&apos;re launching something new or growing what you already have.
        </p>
      </header>

      <BuildScaleToggle onClick={(value) => setBuildScale(value)} />

      <fieldset className="space-y-3">
        <legend className="text-body font-semibold text-foreground">Projected Monthly Budget</legend>
        <Slider
          sharp
          min={200}
          max={20000}
          step={200}
          value={budgetRange}
          onValueChange={(value) => setBudgetRange(value as [number, number])}
        />
        <div className="flex items-center justify-between text-smalltext">
          <span className="font-bold text-primary">${budgetRange[0].toLocaleString()}</span>
          <span className="text-foreground/60">to</span>
          <span className="font-bold text-primary">
            ${budgetRange[1].toLocaleString()}
            {budgetRange[1] >= 20000 ? "+" : ""}
          </span>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-body font-semibold text-foreground">Estimated Project Timeline</legend>
        <Slider
          sharp
          min={1}
          max={24}
          step={1}
          value={timelineRange}
          onValueChange={(v) => setTimelineRange(v as [number, number])}
        />
        <div className="flex items-center justify-between text-smalltext">
          <span className="font-bold text-primary">
            {timelineRange[0]} month{timelineRange[0] > 1 ? "s" : ""}
          </span>
          <span className="text-foreground/60">to</span>
          <span className="font-bold text-primary">
            {timelineRange[1]} month{timelineRange[1] > 1 ? "s" : ""}
            {timelineRange[1] >= 24 ? "+" : ""}
          </span>
        </div>
      </fieldset>

      {currentStep === "company" && (
        <NextButton
          onBack={() => setCurrentStep("product")}
          onClick={() => setCurrentStep("calendar")}
        />
      )}
    </form>
  );
}
