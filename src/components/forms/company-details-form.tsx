import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { backButtonClass, NextButton } from "../landing/components/NextFormButton";
import { Slider } from "../ui/slider2";
import type { FormStep } from "../utils/interfaces";
import type { LeadFeature } from "../../lib/leadProgress";
import { AnalyzedTextareaSection } from "../discorveryForm/AnalyzedTextareaSection";
import {
  EMPTY_SCALE_ANALYSIS,
  SCALE_TIPS,
  debounceEndpoint,
} from "./ideaAnalysis";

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
  "w-full bg-white px-4 py-3 text-smalltext text-text placeholder:text-text/75 focus:outline-none focus:ring-2 focus:ring-accentOne";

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
      <h2 className="text-body font-semibold text-text">Starting features</h2>
      {features.length === 0 && (
        <p className="text-smalltext text-text/75">
          Add the features you want this product to include.
        </p>
      )}
      <ul className="space-y-4">
        {features.map((feature, index) => {
          const id = feature.id ?? `feature-${index}`;
          return (
            <li key={id} className="space-y-3 border-2 border-text/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-smalltext font-semibold text-text">Feature {index + 1}</p>
                <button
                  type="button"
                  onClick={() => setFeatures(features.filter((item) => item.id !== feature.id))}
                  className="text-accentTwo transition-colors hover:text-red-500"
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
  const [currentSystemAnalysis, setCurrentSystemAnalysis] = useState(EMPTY_SCALE_ANALYSIS);

  return (
    <form
      className="space-y-10 font-body"
      onSubmit={(event) => event.preventDefault()}
    >
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em]">Project targets</p>
        <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
          Set project targets
        </h1>
        <p className="text-body text-text/75">
          Set a budget and timeline for this work.
        </p>
      </header>

      <fieldset className="space-y-3">
        <legend className="text-body font-semibold text-text">Projected Monthly Budget</legend>
        <Slider
          sharp
          min={200}
          max={20000}
          step={200}
          value={budgetRange}
          onValueChange={(value) => setBudgetRange(value as [number, number])}
        />
        <div className="flex items-center justify-between text-smalltext">
          <span className="font-bold text-text">${budgetRange[0].toLocaleString()}</span>
          <span className="text-text/75">to</span>
          <span className="font-bold text-text">
            ${budgetRange[1].toLocaleString()}
            {budgetRange[1] >= 20000 ? "+" : ""}
          </span>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-body font-semibold text-text">Estimated Project Timeline</legend>
        <Slider
          sharp
          min={1}
          max={24}
          step={1}
          value={timelineRange}
          onValueChange={(v) => setTimelineRange(v as [number, number])}
        />
        <div className="flex items-center justify-between text-smalltext">
          <span className="font-bold text-text">
            {timelineRange[0]} month{timelineRange[0] > 1 ? "s" : ""}
          </span>
          <span className="text-text/75">to</span>
          <span className="font-bold text-text">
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
          endpoint={debounceEndpoint("scale")}
          analysis={currentSystemAnalysis}
          setAnalysis={setCurrentSystemAnalysis}
          tips={SCALE_TIPS}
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
