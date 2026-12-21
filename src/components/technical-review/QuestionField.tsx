import { useState } from "react";
import type { AnswerValue, Answers, Question } from "./types";
import { questionText } from "./conditions";

// Options that mean "none of the above": picking one clears the others.
const EXCLUSIVE = new Set(["none", "dont_know", "not_sure"]);
const EXCLUSIVE_BY_QUESTION: Record<string, string[]> = { scope_users: ["internal"] };

const inputClass =
  "w-full px-4 py-3 bg-white text-text text-smalltext font-body focus:outline-none focus:ring-2 focus:ring-accentOne placeholder:text-text/75";

function choiceClass(selected: boolean) {
  return [
    "flex flex-col justify-start px-4 py-3 border-2 text-left text-smalltext font-body transition-colors",
    selected
      ? "border-accentThree bg-accentThree text-neutralOne font-semibold"
      : "border-accentThree/70 text-text hover:border-accentThree hover:bg-accentThree hover:text-neutralOne hover:font-semibold",
  ].join(" ");
}

type Props = {
  question: Question;
  answers: Answers;
  onChange: (id: string, value: AnswerValue) => void;
  hint?: string | null;
  placeholder?: string | null;
  // Required and still unanswered after they pressed Next.
  missing?: boolean;
  // Answered but not valid (e.g. a malformed email).
  invalid?: boolean;
  // The intake steps say what's needed in the question itself.
  hideRequiredMark?: boolean;
  columns?: 2 | 3;
  // Show this many options first, with Load more for the rest.
  previewCount?: number;
}

export function QuestionField({
  question: q,
  answers,
  onChange,
  hint,
  placeholder,
  missing = false,
  invalid = false,
  hideRequiredMark = false,
  columns = 2,
  previewCount,
}: Readonly<Props>) {
  const value = answers[q.id];
  const labelId = `${q.id}-label`;
  const [optionsExpanded, setOptionsExpanded] = useState(false);
  const fieldAria = {
    "aria-required": q.required || undefined,
    "aria-invalid": missing || invalid || undefined,
  };

  const toggle = (option: string) => {
    const current = Array.isArray(value) ? value : [];
    if (current.includes(option)) return onChange(q.id, current.filter((v) => v !== option));
    const exclusive = EXCLUSIVE.has(option) || EXCLUSIVE_BY_QUESTION[q.id]?.includes(option);
    const kept = exclusive
      ? []
      : current.filter((v) => !EXCLUSIVE.has(v) && !EXCLUSIVE_BY_QUESTION[q.id]?.includes(v));
    onChange(q.id, [...kept, option]);
  };

  return (
    <fieldset
      id={`q-${q.id}`}
      className={`space-y-3 scroll-mt-32 ${missing ? "border-l-2 border-red-400 pl-4" : ""}`}
      aria-labelledby={labelId}
      aria-invalid={missing || invalid || undefined}
    >
      <legend id={labelId} className="text-body font-semibold text-text">
        {/* The technical subtitle sits just above the question. Inside the
            legend, since a fieldset's legend has to come first. */}
        {q.subtitle && <span className="mb-1 block text-sm font-normal italic text-text/75">{q.subtitle}</span>}
        {questionText(q, answers)}
        {/* {q.required && !hideRequiredMark && (
          <span aria-hidden="true" className="ml-1 text-neutralOne">
            *
          </span>
        )} */}
        {q.required && <span className="sr-only"> (required)</span>}
        {/* {!q.required && <span className="ml-2 text-smalltext font-normal text-text/75">(optional)</span>} */}
        {missing && <span className="ml-2 text-smalltext font-normal text-red-400">Required</span>}
      </legend>
      {hint && <p className="-mt-1 text-sm text-neutralOne/90">{hint}</p>}

      {(q.type === "email" || q.type === "text") && (
        <input
          type={q.type === "email" ? "email" : "text"}
          autoComplete={q.type === "email" ? "email" : q.id === "intro_name" ? "name" : q.id === "intro_company" ? "organization" : "off"}
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          placeholder={placeholder ?? q.placeholder ?? ""}
          onChange={(e) => onChange(q.id, e.target.value)}
          aria-labelledby={labelId}
          {...fieldAria}
        />
      )}

      {q.type === "long_text" && (
        <textarea
          className={`${inputClass} min-h-28 resize-y`}
          value={typeof value === "string" ? value : ""}
          placeholder={placeholder ?? q.placeholder ?? "One per line"}
          onChange={(e) => onChange(q.id, e.target.value)}
          aria-labelledby={labelId}
          {...fieldAria}
        />
      )}

      {(q.type === "single" || q.type === "check") && (
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          {...fieldAria}
          className={
            q.type === "check"
              ? "flex flex-wrap gap-3"
              : columns === 3
                ? "grid grid-cols-1 gap-3 sm:grid-cols-3"
                : "grid grid-cols-1 gap-3 sm:grid-cols-2"
          }
        >
          {q.options?.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={value === o.value}
              className={`${choiceClass(value === o.value)} ${q.type === "check" ? "min-w-24 text-center" : ""}`}
              onClick={() => onChange(q.id, o.value)}
            >
              {o.title ? (
                <>
                  <span className="block font-semibold">{o.title}</span>
                  <span className="mt-1 block font-normal">{o.label}</span>
                </>
              ) : (
                o.label
              )}
            </button>
          ))}
        </div>
      )}

      {q.type === "multi" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-labelledby={labelId}>
          {visibleMultiOptions(q.options, value, previewCount, optionsExpanded).map((o) => {
            const selected = Array.isArray(value) && value.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                role="checkbox"
                aria-checked={selected}
                className={choiceClass(selected)}
                onClick={() => toggle(o.value)}
              >
                {o.label}
              </button>
            );
          })}
          <div className="flex items-center justify-between gap-3 sm:col-span-2">
            <p className="text-sm text-accentTwo">Pick all that apply.</p>
            {canLoadMoreOptions(q.options, value, previewCount, optionsExpanded) && (
              <button
                type="button"
                className="bg-accentThree px-3 py-1.5 text-sm text-neutralOne"
                onClick={() => setOptionsExpanded(true)}
              >
                Load more
              </button>
            )}
          </div>
        </div>
      )}
    </fieldset>
  );
}

function selectedValues(value: AnswerValue | undefined) {
  return Array.isArray(value) ? value : [];
}

function hasHiddenSelection(
  options: Question["options"],
  value: AnswerValue | undefined,
  previewCount: number | undefined,
) {
  if (previewCount == null || !options) return false;
  const selected = selectedValues(value);
  return options.slice(previewCount).some((option) => selected.includes(option.value));
}

function canLoadMoreOptions(
  options: Question["options"],
  value: AnswerValue | undefined,
  previewCount: number | undefined,
  expanded: boolean,
) {
  if (previewCount == null || !options || expanded) return false;
  if (options.length <= previewCount) return false;
  return !hasHiddenSelection(options, value, previewCount);
}

function visibleMultiOptions(
  options: Question["options"],
  value: AnswerValue | undefined,
  previewCount: number | undefined,
  expanded: boolean,
) {
  if (!options) return [];
  if (!canLoadMoreOptions(options, value, previewCount, expanded)) return options;
  return options.slice(0, previewCount);
}
