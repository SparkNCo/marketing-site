import { isAnswered, isShown } from "./conditions";
import { QuestionField } from "./QuestionField";
import { phAttrs } from "../../lib/posthog";
import { Spinner } from "../ui/spinner";
import type { AnswerValue, Answers, IdeaEnrichment, Question } from "./types";

// /assessment checklist: one menu item per module, opened in any order, each
// with its own progress. Product scope, Governance and Data privacy come
// first (context for the plan); then the plan's areas (Building / MVP /
// Scaling) or the Idea question groups.

export type ChecklistSection = {
  key: string;
  title: string;
  questions: Question[];
  copy?: string;
  note?: string; // privacy note under the title
  // Context module: submitting it (leaving it) recalculates the plan.
  context?: boolean;
};

const primaryButtonClass =
  "px-6 py-3 bg-accentThree text-smalltext font-bold text-neutralOne hover:opacity-90 transition-opacity disabled:opacity-50";
const backButtonClass =
  "inline-flex items-center gap-2 text-smalltext font-semibold text-text/75 hover:underline underline-offset-4";

// `shown` is every question on screen, including optional ones. `total` is
// the required ones (or all of them, when none are required): that's what
// has to be answered before the topic counts as done.
export function sectionProgress(section: ChecklistSection, answers: Answers) {
  const shown = section.questions.filter((q) => isShown(q, answers));
  const counted = shown.some((q) => q.required) ? shown.filter((q) => q.required) : shown;
  const answered = counted.filter((q) => isAnswered(answers[q.id])).length;
  return { answered, total: counted.length, shown: shown.length, done: answered === counted.length };
}

const pad = (n: number) => String(n).padStart(2, "0");

const REPORT_INCLUDES = [
  { n: "01", text: "A Production Readiness Score" },
  { n: "02", text: "Tailored Recommendations" },
  { n: "03", text: "A Guide for your AI Coding Agent" },
];

function ProgressBar({ value, total, label }: Readonly<{ value: number; total: number; label: string }>) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div
      className="h-1.5 w-full bg-text/10"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="h-full bg-accentOne transition-all duration-300" style={{ width: `${pct}%` }} />
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
      <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Chevron({ left = false }: Readonly<{ left?: boolean }>) {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d={left ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type HomeProps = {
  sections: ChecklistSection[];
  answers: Answers;
  onOpen: (key: string) => void;
  onResults: () => void;
  loadingResults: boolean;
  error: string | null;
  bookingUrl: string;
  // False while the plan is still being worked out (no results yet).
  canFinish: boolean;
  updating: boolean;
  // Modules the last recalculation added or added questions to, with the
  // mark to show ("New", "+2 new questions").
  newKeys: Map<string, string>;
};

export function ChecklistHome({
  sections,
  answers,
  onOpen,
  onResults,
  loadingResults,
  error,
  bookingUrl,
  canFinish,
  updating,
  newKeys,
}: Readonly<HomeProps>) {
  const progress = sections.map((s) => sectionProgress(s, answers));
  const answered = progress.reduce((n, p) => n + p.answered, 0);
  const total = progress.reduce((n, p) => n + p.total, 0);
  const allDone = canFinish && progress.every((p) => p.done);
  const nextIndex = progress.findIndex((p) => !p.done);
  const nextSection = nextIndex >= 0 ? sections[nextIndex] : null;

  return (
    <div className="space-y-4">
      <header className="space-y-4">
        <p className="text-smalltext uppercase tracking-[0.2em] text-text">Your technical assessment</p>
        <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">Build with Confidence</h1>
        <p className="text-body text-text/75">
          Complete the modules below to generate a report of where you are today, and where you need to be for a secure and profitable venture. Your report will include:
        </p>
        <div className="space-y-3 py-2">
          <ul className="grid gap-3 sm:grid-cols-3">
            {REPORT_INCLUDES.map((item) => (
              <li key={item.n} className="border border-text/20 px-4 py-4">
                <span className="font-title text-sm font-semibold tracking-[0.14em] text-text">{item.n}</span>
                <p className="mt-2 font-title text-[17px] font-semibold leading-snug text-text">{item.text}</p>
              </li>
            ))}
          </ul>
          <p className="text-body text-text/75 py-3">
            From there, you can book 30 minutes with us to walk you through your report and review your codebase.
          </p>
          {nextSection ? (
            <button
              type="button"
              className={primaryButtonClass}
              onClick={() => onOpen(nextSection.key)}
              {...phAttrs("assessment-checklist-start", "Ready to get started?", "checklist")}
            >
               Ready to get started?
            </button>
          ) : null}
        </div>
        <ProgressBar value={answered} total={total} label="Overall progress" />
      </header>

      {allDone && (
        <section className="flex flex-col gap-4 border-2 border-accentOne bg-accentOne/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-heading2 font-bold text-text">Your results are ready</h2>
            <p className="text-smalltext text-text/75">
              See your score, what to fix first, and an AGENTS.md file for your repository.
            </p>
          </div>
          <button
            type="button"
            className={`${primaryButtonClass} inline-flex shrink-0 items-center gap-2`}
            onClick={onResults}
            disabled={loadingResults}
            {...phAttrs("assessment-checklist-results", "See my results", "checklist")}
          >
            {loadingResults && <Spinner className="size-4" />}
            {loadingResults ? "Building your report…" : "See my results"}
          </button>
        </section>
      )}
      {error && (
        <p role="alert" className="text-smalltext text-red-400">
          {error}
        </p>
      )}

      <section className="space-y-4 mt-2" aria-labelledby="contents-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="contents-heading" className="text-heading2 font-bold text-text">
            Table of contents
          </h2>
          <span className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-accentThree font-bold/75">
            {updating && <Spinner className="size-3.5 text-accentOne" />}
            {updating ? "Updating your checklist…" : `${pad(sections.length)} topics`}
          </span>
        </div>
        <ul className="space-y-3">
          {sections.map((s, i) => {
            const p = progress[i];
            return (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => onOpen(s.key)}
                  {...phAttrs(`assessment-checklist-open-${s.key}`, s.title, "checklist")}
                  className="group flex w-full items-center gap-4 border border-text/15 bg-neutralOne px-5 py-4 text-left transition-colors hover:border-accentOne"
                >
                  <span className="text-smalltext font-semibold text-accentTwo">{pad(i + 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-body font-semibold text-text group-hover:text-accentOne">{s.title}</span>
                      {newKeys.has(s.key) && (
                        <span className="bg-accentThree px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-neutralOne">
                          {newKeys.get(s.key)}
                        </span>
                      )}
                    </span>
                    {s.copy && <span className="block text-sm text-text/75">{s.copy}</span>}
                    <span className="block text-sm text-text/75">
                      {p.shown} question{p.shown === 1 ? "" : "s"}
                    </span>
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1 text-sm font-semibold ${
                      p.done ? "bg-accentThree text-neutralOne" : "border border-text/20 text-text/75"
                    }`}
                  >
                    {p.done && <CheckIcon />}
                    {p.answered} / {p.total}
                  </span>
                  <Chevron />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Off-white with black text, so it stands out on the dark page. */}
      <aside className="flex flex-col gap-4 bg-text p-6 text-base sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm uppercase tracking-[0.2em] text-neutralOne">code scan and consult</p>
          <h2 className="text-body font-bold text-base">Want a second set of eyes?</h2>
          <p className="text-smalltext text-base/80">
            Book a 30 minute call with a specialist who can review both your code and your business, and help guide you to your next step
          </p>
        </div>
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${primaryButtonClass} shrink-0 text-center`}
          {...phAttrs("assessment-checklist-book-consult", "Book a consult", "checklist")}
        >
          Book a consult
        </a>
      </aside>
    </div>
  );
}

type SectionProps = {
  section: ChecklistSection;
  index: number;
  count: number;
  answers: Answers;
  onChange: (id: string, value: AnswerValue) => void;
  onBack: () => void;
  onNext: (() => void) | null;
  // The last topic's button instead of Next: back to the checklist.
  onFinish: () => void;
  enrichment: IdeaEnrichment | null;
};

export function SectionView({
  section,
  index,
  count,
  answers,
  onChange,
  onBack,
  onNext,
  onFinish,
  enrichment,
}: Readonly<SectionProps>) {
  const p = sectionProgress(section, answers);
  const shown = section.questions.filter((q) => isShown(q, answers));
  const phStep = `module:${section.key}`;

  return (
    <section className="space-y-8" aria-labelledby="section-title">
      <button
        type="button"
        className={backButtonClass}
        onClick={onBack}
        {...phAttrs(`assessment-${section.key}-all-topics`, "All topics", phStep)}
      >
        <Chevron left /> All topics
      </button>

      <header className="space-y-3">
        <p className="flex items-center gap-3 text-sm uppercase tracking-[0.2em] text-accentThree font-bold/75">
          Assessment <span className="h-px w-8 bg-text/30" aria-hidden="true" /> {pad(index + 1)} / {pad(count)}
        </p>
        <h1 id="section-title" className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
          {section.title}
        </h1>
        {section.copy && <p className="text-body text-text/75">{section.copy}</p>}
        {section.note && <p className="border-l-2 border-accentOne pl-4 text-smalltext text-text/75">{section.note}</p>}
      </header>

      <div className="space-y-2">
        <div className="flex justify-between text-smalltext text-text/75">
          <span>Section progress</span>
          <span>
            <strong className="text-text">{p.answered}</strong> of {p.total} answered
          </span>
        </div>
        <ProgressBar value={p.answered} total={p.total} label="Section progress" />
      </div>

      <ol className="space-y-8">
        {shown.map((q) => (
          <li key={q.id}>
            <QuestionField
              question={q}
              answers={answers}
              onChange={onChange}
              hint={enrichment?.questions[q.id]?.hint}
              placeholder={enrichment?.questions[q.id]?.placeholder}
              phStep={phStep}
            />
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-text/10 pt-6">
        <button
          type="button"
          className={backButtonClass}
          onClick={onBack}
          {...phAttrs(`assessment-${section.key}-back`, "Back to all topics", phStep)}
        >
          <Chevron left /> Back to all topics
        </button>
        <div className="flex items-center gap-4">
          <span className="text-sm text-accentTwo">Progress saves automatically</span>
          {p.done && (
            <button
              type="button"
              className={primaryButtonClass}
              onClick={onNext ?? onFinish}
              {...phAttrs(`assessment-${section.key}-${onNext ? "next" : "finish"}`, onNext ? "Next topic" : "Finish", phStep)}
            >
              {onNext ? "Next topic" : "Finish"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
