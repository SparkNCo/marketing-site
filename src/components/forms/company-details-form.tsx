import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { backButtonClass, NextButton } from "../landing/components/NextFormButton";
import { Slider } from "../ui/slider2";
import type { FormStep } from "../utils/interfaces";
import type { LeadFeature } from "../../lib/leadProgress";
import { AnalyzedTextareaSection } from "../discorveryForm/AnalyzedTextareaSection";

export type CompanyDetailsFormProps = Readonly<{
  currentStep: string;
  setCurrentStep: (step: FormStep) => void;
  budgetRange: readonly [number, number];
  setBudgetRange: (v: readonly [number, number]) => void;
  timelineRange: readonly [number, number];
  setTimelineRange: (v: readonly [number, number]) => void;
  buildScale: "build" | "scale";
  features: LeadFeature[];
  setFeatures: (features: LeadFeature[]) => void;
  currentState: string;
  setCurrentState: (value: string) => void;
  saving?: boolean;
}>;

const fieldClass =
  "w-full bg-secondary px-4 py-3 text-smalltext text-[#0d0d0e] placeholder:text-[#0d0d0e]/50 focus:outline-none focus:ring-2 focus:ring-primary";

function FeatureEditor({
  features,
  setFeatures,
}: Readonly<{
  features: LeadFeature[];
  setFeatures: (features: LeadFeature[]) => void;
}>) {
  const update = (id: string, patch: Partial<Pick<LeadFeature, "title" | "description">>) => {
    setFeatures(features.map((feature) => (feature.id === id ? { ...feature, ...patch } : feature)));
  };

  return (
    <section className="space-y-4">
      <h2 className="text-body font-semibold text-foreground">Starting features</h2>
      {features.length === 0 && (
        <p className="text-smalltext text-foreground/70">
          Add the features you want this product to include.
        </p>
      )}
      <ul className="space-y-4">
        {features.map((feature, index) => {
          const id = feature.id ?? `feature-${index}`;
          return (
            <li key={id} className="space-y-3 border-2 border-foreground/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-smalltext font-semibold text-foreground">Feature {index + 1}</p>
                <button
                  type="button"
                  onClick={() => setFeatures(features.filter((item) => item.id !== feature.id))}
                  className="text-foreground/50 transition-colors hover:text-red-500"
                  aria-label={`Delete feature ${index + 1}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <input
                value={feature.title}
                onChange={(event) => update(id, { title: event.target.value })}
                placeholder="Feature name"
                aria-label={`Feature ${index + 1} title`}
                className={fieldClass}
              />
              <textarea
                value={feature.description}
                onChange={(event) => update(id, { description: event.target.value })}
                placeholder="What this feature does"
                rows={3}
                aria-label={`Feature ${index + 1} description`}
                className={`${fieldClass} resize-y`}
              />
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() =>
          setFeatures([...features, { id: crypto.randomUUID(), title: "", description: "" }])
        }
        className={backButtonClass}
      >
        <Plus className="mr-2 inline size-4" />
        Add feature
      </button>
    </section>
  );
}

const CURRENT_SYSTEM_TIPS = [
  { key: "user", text: "Who will use the system?" },
  { key: "capability", text: "What capabilities exist?" },
  { key: "reason", text: "Why are you looking to scale now?" },
  { key: "limitations", text: "What are the current limitations?" },
];

export function CompanyDetailsForm({
  currentStep,
  setCurrentStep,
  budgetRange,
  setBudgetRange,
  timelineRange,
  setTimelineRange,
  buildScale,
  features,
  setFeatures,
  currentState,
  setCurrentState,
  saving = false,
}: CompanyDetailsFormProps) {
  const [currentSystemAnalysis, setCurrentSystemAnalysis] = useState({
    user: false,
    capability: false,
    reason: false,
    limitations: false,
  });

  return (
    <form
      className="space-y-10 font-body"
      onSubmit={(event) => event.preventDefault()}
    >
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-primary">Project targets</p>
        <h1 className="text-heading1 font-bold leading-tight text-foreground md:text-[48px]">
          Set project targets
        </h1>
        <p className="text-body text-foreground/85">
          Set a budget and timeline for this work.
        </p>
      </header>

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

      {buildScale === "scale" ? (
        <AnalyzedTextareaSection
          title="Current system"
          value={currentState}
          onChange={setCurrentState}
          endpoint="/debounce?type=current-state"
          analysis={currentSystemAnalysis}
          setAnalysis={setCurrentSystemAnalysis}
          tips={CURRENT_SYSTEM_TIPS}
          placeholder="Current resources, tools..."
        />
      ) : (
        <FeatureEditor features={features} setFeatures={setFeatures} />
      )}

      {currentStep === "company" && (
        <NextButton
          onBack={() => setCurrentStep("product")}
          onClick={() => setCurrentStep("calendar")}
          loading={saving}
        />
      )}
    </form>
  );
}
