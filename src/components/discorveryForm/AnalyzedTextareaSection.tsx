"use client";

import { Check } from "lucide-react";
import { AIAnalyzedTextarea } from "../forms/AIAnalyzedTextarea";

type Tip<T> = {
  key: keyof T;
  text: string;
};

type Props<T> = {
  title: string;
  value: string;
  onChange: (value: string) => void;
  endpoint: string;
  analysis: T;
  setAnalysis: (val: T) => void;
  tips: Tip<T>[];
  placeholder: string;
  readOnly?: boolean;
};

export function AnalyzedTextareaSection<T extends Record<string, boolean>>({
  title,
  value,
  onChange,
  endpoint,
  analysis,
  setAnalysis,
  tips,
  placeholder,
  readOnly = false,
}: Readonly<Props<T>>) {
  const passedCount = Object.values(analysis).filter(Boolean).length;
  const progress = Math.round(
    (passedCount / Object.keys(analysis).length) * 100,
  );

  return (
    <fieldset className="space-y-4">
      <legend className="text-body font-semibold text-text">{title}</legend>

      <AIAnalyzedTextarea
        value={value}
        onChange={onChange}
        endpoint={endpoint}
        onAnalysis={(data) => setAnalysis(data as unknown as T)}
        placeholder={placeholder}
        wait={2000}
        readOnly={readOnly}
        className="min-h-28 resize-y text-smalltext text-base placeholder:text-base/50"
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

      <ul className="space-y-2">
        {tips.map((tip) => {
          const isDone = analysis[tip.key];
          return (
            <li key={tip.key as string} className="flex items-start gap-2 text-smalltext">
              <Check className={`mt-0.5 size-4 ${isDone ? "text-neutralOne" : "text-text/40"}`} />
              <span className={isDone ? "text-text" : "text-text/60"}>{tip.text}</span>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
