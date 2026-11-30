"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { FormStep } from "../utils/interfaces";
import { AIAnalyzedTextarea } from "./AIAnalyzedTextarea";
import { NextButton } from "../landing/components/NextFormButton";
import { QuestionField } from "../technical-review/QuestionField";
import type { AnswerValue, Question } from "../technical-review/types";

const STAGE_QUESTION: Question = {
  id: "stage",
  text: "Where is your product today?",
  type: "single",
  required: true,
  options: [
    { value: "idea", label: "Just an idea — haven't started building" },
    { value: "building", label: "Building — work has started, not yet in users' hands" },
    { value: "mvp", label: "MVP — live with early users or customers" },
    { value: "scaling", label: "Scaling — growing usage, team or customers" },
  ],
};

type ProductIdeaFormProps = Readonly<{
  setCurrentStep: (step: FormStep) => void;
  productIdea: string;
  setProductIdea: (value: string) => void;
  stage: string;
  setStage: (value: string) => void;
  saving?: boolean;
}>;

export type AIResponse = {
  audience: boolean;
  problem: boolean;
  idea: boolean;
  stage: boolean;
};

export function ProductIdeaForm({
  setCurrentStep,
  productIdea,
  setProductIdea,
  stage,
  setStage,
  saving = false,
}: ProductIdeaFormProps) {
  const [analysis, setAnalysis] = useState<AIResponse>({
    audience: false,
    problem: false,
    idea: false,
    stage: false,
  });
  const [showMissing, setShowMissing] = useState(false);

  const passedCount = Object.values(analysis).filter(Boolean).length;
  const progress = Math.round((passedCount / 4) * 100);
  const canProceed = passedCount >= 2 && stage.length > 0;

  const handleNext = () => {
    if (!stage) {
      setShowMissing(true);
      document.getElementById("q-stage")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (canProceed) {
      setCurrentStep("company");
    }
  };

  const tips = [
    { key: "audience", text: "Who is your target audience?" },
    { key: "problem", text: "What problem are you solving?" },
    { key: "idea", text: "Describe what your product does." },
    { key: "stage", text: "What stage is your business in?" },
  ];

  return (
    <form
      className="space-y-10"
      onSubmit={(e) => {
        e.preventDefault();
        handleNext();
      }}
    >
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-primary">Your product</p>
        <h1 className="text-heading1 font-bold leading-tight text-foreground md:text-[48px]">
          Describe your product idea
        </h1>
        <p className="text-body text-foreground/85">
          Tell us about your vision, and we&apos;ll bring it to life.
        </p>
      </header>

      <QuestionField
        question={STAGE_QUESTION}
        answers={{ stage }}
        onChange={(_id: string, value: AnswerValue) => {
          setShowMissing(false);
          setStage(typeof value === "string" ? value : "");
        }}
        missing={showMissing && !stage}
      />

      <div className="space-y-4">
        <AIAnalyzedTextarea
          value={productIdea}
          onChange={setProductIdea}
          endpoint="/debounce?type=idea"
          onAnalysis={setAnalysis}
          placeholder="Describe your software product idea..."
          wait={500}
          className="min-h-28 resize-y text-smalltext text-[#0d0d0e] placeholder:text-[#0d0d0e]/50"
        />
        <div
          className="h-1.5 w-full bg-foreground/10"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="How complete this description is"
        >
          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <ul className="space-y-2">
          {tips.map((tip) => {
            const isDone = analysis[tip.key as keyof AIResponse];
            return (
              <li key={tip.key} className="flex items-start gap-2 text-smalltext">
                <Check className={`mt-0.5 size-4 ${isDone ? "text-primary" : "text-foreground/40"}`} />
                <span className={isDone ? "text-foreground" : "text-foreground/60"}>{tip.text}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <NextButton
        onBack={() => setCurrentStep("contact")}
        onClick={handleNext}
        disabled={!canProceed}
        loading={saving}
      />
    </form>
  );
}
