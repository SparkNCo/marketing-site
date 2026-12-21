"use client";

import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import type { FormStep } from "../utils/interfaces";
import { AIAnalyzedTextarea } from "./AIAnalyzedTextarea";
import { NextButton } from "../landing/components/NextFormButton";
import { Slider } from "../ui/slider2";
import { QuestionField } from "../technical-review/QuestionField";
import type { AnswerValue, Question } from "../technical-review/types";
import type { IntakePath } from "../landing/engagementPath";
import { phAttrs, phInputAttrs } from "../../lib/posthog";
import {
  EMPTY_ANALYSIS_BY_PATH,
  TIPS_BY_PATH,
  debounceEndpoint,
  type IdeaAnalysis,
} from "./ideaAnalysis";

const STAGE_OPTIONS: Record<
  IntakePath,
  ReadonlyArray<{ value: string; title: string; label: string }>
> = {
  build: [
    { value: "idea", title: "Just an idea", label: "Haven't started building" },
    { value: "building", title: "Building", label: "Work has started, not yet in users' hands" },
    { value: "mvp", title: "MVP", label: "Live with early users or customers" },
  ],
  streamline: [
    { value: "idea", title: "Brainstorming", label: "Finding opportunities to automate" },
    { value: "building", title: "Exploring", label: "Looking for the right delivery partner" },
    { value: "scaling", title: "Maintaining", label: "Fix and enhance existing systems" },
  ],
  scale: [
    { value: "idea", title: "Brainstorming", label: "Finding opportunities to automate" },
    { value: "building", title: "Exploring", label: "Looking for the right delivery partner" },
    { value: "scaling", title: "Maintaining", label: "Fix and enhance existing systems" },
  ],
};

const TEXTAREA_LABELS: Record<IntakePath, string> = {
  build: "Tell us what you're working on",
  streamline: "How can we help scale your business?",
  scale: "How can we scale your delivery?",
};

const PAGE_TITLES: Record<IntakePath, string> = {
  build: "Describe your idea",
  streamline: "What needs automation?",
  scale: "Where's the friction?",
};

const STAGE_QUESTIONS: Record<IntakePath, string> = {
  build: "Has work started on your product yet?",
  streamline: "What stage are you in of your discovery",
  scale: "Has work started on your product yet?",
};

function stageQuestionForPath(path: IntakePath): Question {
  return {
    id: "stage",
    text: STAGE_QUESTIONS[path],
    type: "single",
    required: true,
    options: STAGE_OPTIONS[path].map((option) => ({
      value: option.value,
      title: option.title,
      label: option.label,
    })),
  };
}

type ProductIdeaFormProps = Readonly<{
  setCurrentStep: (step: FormStep) => void;
  productIdea: string;
  setProductIdea: (value: string) => void;
  stage: string;
  setStage: (value: string) => void;
  path?: IntakePath;
  saving?: boolean;
  budgetRange: readonly [number, number];
  setBudgetRange: (value: readonly [number, number]) => void;
  timelineRange: readonly [number, number];
  setTimelineRange: (value: readonly [number, number]) => void;
}>;

export function ProductIdeaForm({
  setCurrentStep,
  productIdea,
  setProductIdea,
  stage,
  setStage,
  path = "build",
  saving = false,
  budgetRange,
  setBudgetRange,
  timelineRange,
  setTimelineRange,
}: ProductIdeaFormProps) {
  const emptyAnalysis = EMPTY_ANALYSIS_BY_PATH[path];
  const [analysis, setAnalysis] = useState<IdeaAnalysis>(emptyAnalysis);
  const [showMissing, setShowMissing] = useState(false);
  const stageQuestion = useMemo(() => stageQuestionForPath(path), [path]);
  const visibleStageValues = useMemo(
    () => new Set(stageQuestion.options?.map((option) => option.value) ?? []),
    [stageQuestion],
  );

  useEffect(() => {
    if (stage && !visibleStageValues.has(stage)) setStage("");
  }, [stage, setStage, visibleStageValues]);

  useEffect(() => {
    setAnalysis(EMPTY_ANALYSIS_BY_PATH[path]);
  }, [path]);

  const tips = TIPS_BY_PATH[path];
  const passedCount = Object.values(analysis).filter(Boolean).length;
  const progress = Math.round((passedCount / tips.length) * 100);
  const canProceed = passedCount >= 2 && stage.length > 0 && visibleStageValues.has(stage);

  const handleNext = () => {
    if (!stage) {
      setShowMissing(true);
      document.getElementById("q-stage")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (canProceed) {
      setCurrentStep("calendar");
    }
  };

  return (
    <form
      className="space-y-10"
      onSubmit={(e) => {
        e.preventDefault();
        handleNext();
      }}
    >
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em]">Your product</p>
        <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
          {PAGE_TITLES[path]}
        </h1>
        <p className="text-body text-text/75">
          Tell us about your vision, and we&apos;ll bring it to life.
        </p>
      </header>

      <QuestionField
        question={stageQuestion}
        answers={{ stage }}
        onChange={(_id: string, value: AnswerValue) => {
          setShowMissing(false);
          setStage(typeof value === "string" ? value : "");
        }}
        missing={showMissing && !stage}
        columns={3}
        phStep="product"
        phPrefix="landing"
      />
      {showMissing && !stage && (
        <p role="alert" className="-mt-6 text-smalltext text-red-400">
          Choose a stage to continue.
        </p>
      )}

      <div className="space-y-4">
        <label htmlFor="product-idea" className="block text-body font-semibold text-text">
          {TEXTAREA_LABELS[path]}
        </label>
        <AIAnalyzedTextarea
          id="product-idea"
          required
          describedBy="product-idea-tips"
          value={productIdea}
          onChange={setProductIdea}
          endpoint={debounceEndpoint(path)}
          emptyAnalysis={emptyAnalysis}
          onAnalysis={setAnalysis}
          placeholder=""
          wait={500}
          rows={4}
          phProps={phInputAttrs("landing-product-description", TEXTAREA_LABELS[path], "product", "product_idea")}
          className="!min-h-24 resize-y text-smalltext text-text placeholder:text-text/75"
        />
        <div
          className="h-1.5 w-full bg-text/10"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="How complete this description is"
        >
          <div className="h-full bg-accentOne transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <ul id="product-idea-tips" className="space-y-2">
          {tips.map((tip) => {
            const isDone = Boolean(analysis[tip.key as string]);
            return (
              <li key={tip.key} className="flex items-start gap-2 text-smalltext">
                <Check className={`mt-0.5 size-4 ${isDone ? "text-accentOne" : "text-text/75"}`} />
                <span className={isDone ? "text-text" : "text-text/75"}>{tip.text}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <fieldset className="space-y-3">
          <legend className="text-body font-semibold text-text">Projected Monthly Budget</legend>
          <Slider
            sharp
            min={200}
            max={20000}
            step={200}
            thumbLabels={["Minimum monthly budget", "Maximum monthly budget"]}
            formatValue={(v) => `$${v.toLocaleString()}${v >= 20000 ? " or more" : ""} per month`}
            value={budgetRange}
            onValueChange={(value) => setBudgetRange(value as [number, number])}
            {...phAttrs("landing-product-budget", "Projected Monthly Budget", "product")}
            data-ph-capture-attribute-value={`${budgetRange[0]}-${budgetRange[1]}`}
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
            thumbLabels={["Shortest timeline", "Longest timeline"]}
            formatValue={(v) => `${v} month${v > 1 ? "s" : ""}${v >= 24 ? " or more" : ""}`}
            value={timelineRange}
            onValueChange={(value) => setTimelineRange(value as [number, number])}
            {...phAttrs("landing-product-timeline", "Estimated Project Timeline", "product")}
            data-ph-capture-attribute-value={`${timelineRange[0]}-${timelineRange[1]}`}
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
      </div>

      <NextButton
        onBack={() => setCurrentStep("contact")}
        onClick={handleNext}
        disabled={!canProceed}
        loading={saving}
        phStep="product"
        phId="landing-product"
      />
    </form>
  );
}
