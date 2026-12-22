import { useRef, useState } from "react";
import type { AnswerValue, Answers, Question } from "./types";
import { questionText } from "./conditions";
import { phAttrs, phInputAttrs, phSlug } from "../../lib/posthog";

// Options that mean "none of the above": picking one clears the others.
const EXCLUSIVE = new Set(["none", "dont_know", "not_sure"]);
const EXCLUSIVE_BY_QUESTION: Record<string, string[]> = { scope_users: ["internal"] };

function withOption(current: string[], option: string, questionId: string) {
  // "None of the above" style answers can't sit alongside the others.
  const exclusive = EXCLUSIVE.has(option) || EXCLUSIVE_BY_QUESTION[questionId]?.includes(option);
  if (exclusive) return [option];
  const blocked = EXCLUSIVE_BY_QUESTION[questionId];
  return [...current.filter((v) => !EXCLUSIVE.has(v) && !blocked?.includes(v)), option];
}

const inputClass =
  "w-full px-4 py-3 bg-white text-text text-smalltext font-body focus:outline-none focus:ring-2 focus:ring-accentOne placeholder:italic placeholder:text-text/60";

// Hover is limited to real pointers. On touch, :hover sticks after a tap, and
// these hover styles are the same fill as a selected option, so a deselected
// choice keeps looking selected until something else is tapped. Weight stays
// put so the button doesn't resize under the finger and drop the tap.
const choiceHover =
  "[@media(hover:hover)_and_(pointer:fine)]:hover:border-accentThree [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accentThree [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutralOne";

function choiceClass(selected: boolean, row = false) {
  return [
    "flex px-4 py-3 border-2 text-left text-smalltext font-body touch-manipulation select-none",
    row ? "flex-row items-center justify-between gap-3" : "flex-col justify-start",
    selected ? "border-accentThree bg-accentThree text-neutralOne font-semibold" : `border-accentThree/70 text-text ${choiceHover}`,
  ].join(" ");
}

function OptionLabel({ label }: { label: string }) {
  const splitAt = label.search(/[;:]/);
  if (splitAt === -1) return label;
  const lead = label.slice(0, splitAt).trim();
  const rest = label.slice(splitAt + 1).trim();
  if (!lead || !rest) return label;
  return (
    <>
      <span className="block font-semibold">{lead}</span>
      <span className="mt-1 block font-normal">{rest}</span>
    </>
  );
}

function ChoiceArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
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
  // Choosing an option moves to the next step. Each choice shows a trailing arrow.
  advances?: boolean;
  // SPA-782: the step this field is in, and the start of its ids
  // ("landing" when the homepage intake reuses it), for PostHog.
  phStep?: string;
  phPrefix?: string;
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
  advances = false,
  phStep = "assessment",
  phPrefix = "assessment",
}: Readonly<Props>) {
  const value = answers[q.id];
  // SPA-764: required / missing on the control itself.
  const fieldAria = {
    "aria-required": q.required || undefined,
    "aria-invalid": missing || invalid || undefined,
  };
  const phId = `${phPrefix}-${q.id}`;
  const text = questionText(q, answers);
  const option = (o: { value: string; label: string; title?: string }) =>
    phAttrs(`${phId}-${phSlug(o.value)}`, o.title ?? o.label, phStep);
  const labelId = `${q.id}-label`;
  const [optionsExpanded, setOptionsExpanded] = useState(false);
  // Latest selection, updated in the tap handler. Reading props here drops
  // taps that land before the next render, which is what made repeated taps
  // on one option fight each other.
  const selectedRef = useRef<string[]>(Array.isArray(value) ? value : []);
  selectedRef.current = Array.isArray(value) ? value : [];

  const toggle = (option: string) => {
    const current = selectedRef.current;
    const next = current.includes(option) ? current.filter((v) => v !== option) : withOption(current, option, q.id);
    selectedRef.current = next;
    onChange(q.id, next);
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
        {text}
        {/* {q.required && !hideRequiredMark && (
          <span aria-hidden="true" className="ml-1 text-neutralOne">
            *
          </span>
        )} */}
        {q.required && <span className="sr-only"> (required)</span>}
        {/* {!q.required && <span className="ml-2 text-smalltext font-normal text-text/75">(optional)</span>} */}
        {missing && <span className="ml-2 text-smalltext font-normal text-red-400">Required</span>}
      </legend>
      {hint && <p className="-mt-1 text-sm italic text-text/75">{hint}</p>}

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
          {...phInputAttrs(phId, text, phStep, q.id)}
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
          {...phInputAttrs(phId, text, phStep, q.id)}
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
              className={`${choiceClass(value === o.value, advances)} ${q.type === "check" ? "min-w-24 text-center" : ""}`}
              onClick={() => onChange(q.id, o.value)}
              {...option(o)}
            >
              <span className={advances ? "min-w-0" : undefined}>
                {o.title ? (
                  <>
                    <span className="block font-semibold">{o.title}</span>
                    <span className="mt-1 block font-normal">{o.label}</span>
                  </>
                ) : (
                  <OptionLabel label={o.label} />
                )}
              </span>
              {advances && <ChoiceArrow />}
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
                {...option(o)}
              >
                <OptionLabel label={o.label} />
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
                {...phAttrs(`${phId}-load-more`, "Load more", phStep)}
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
