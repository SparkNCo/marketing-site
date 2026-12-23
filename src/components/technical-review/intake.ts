// Everything /assessment asks before the checklist: the four wizard steps
// (stage, concerns, company and role, name and email), their questions and
// their copy. All hardcoded (SPA-785), so nothing is fetched from the backend
// until the email is given. AssessmentFlow.tsx only runs the steps.
import type { AssessmentStage } from "./api";
import type { AnswerValue, Question } from "./types";

// ── Intro questions ─────────────────────────────────────────────────────────
// Copies of the technical-review function's INTRO and STAGE_QUESTION
// (engine/catalog.ts in the portal). Keep the IDs, option values and required
// flags in step with it: /start and /intro check them.

const INTRO_QUESTIONS: Question[] = [
  { id: "intro_email", text: "Where should we send your personalized report?", type: "email", required: true, placeholder: "bob@example.com" },
  { id: "intro_name", text: "Your name", type: "text", required: true, placeholder: "Bob Smith" },
  { id: "intro_company", text: "Company name", type: "text", required: false, placeholder: "Acme Inc." },
  {
    id: "intro_role",
    text: "What best describes you?",
    type: "single",
    required: true,
    options: [
      { value: "founder", label: "Founder" },
      { value: "cto", label: "CTO / Head of Engineering" },
      { value: "product", label: "Product owner / PM" },
      { value: "operations", label: "Operations" },
      { value: "other", label: "Other" },
    ],
  },
  {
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
  },
];

export const INTRO_PAGE = {
  title: "Find the gaps in your product",
  copy: "Start with the basics. Next you'll get a checklist tailored to your product, to answer at your own pace.",
  questions: INTRO_QUESTIONS,
};

// ── Wizard steps ────────────────────────────────────────────────────────────
// First visit only. The value of the report sits above the question, and
// why this step is being asked is in that same line. Stage moves on as soon
// as it's chosen. Concerns, company, and role wait for Continue. The lead
// is created only from the last button.
export const WIZARD_STEPS: { name: string; ids: string[]; kicker: string; title: string; body: string }[] = [
  {
    name: "stage",
    ids: ["stage"],
    kicker: "Free code review & report",
    title: "From vibe coded to production ready",
    body: "Find the gaps between a product that demos well and one your business can rely on.",
  },
  {
    name: "concerns",
    ids: ["concerns"],
    kicker: "Prevalent risks",
    title: "Where should we start?",
    body: "Pick what weighs most on your mind. We'll start there, but the assessment still covers everything.",
  },
  {
    name: "company_role",
    ids: ["intro_company", "intro_role"],
    kicker: "Who you are",
    title: "A report written for you",
    body: "Whether you own the software, the product, or the whole company, the report has to make sense for you.",
  },
  {
    name: "contact",
    ids: ["intro_name", "intro_email"],
    kicker: "Your personalized report",
    title: "Where should we send your report?",
    body: "We'll send you a link to your assessment so you can work on it at your own pace, and a final copy of your report when you're done as well.",
  },
];

// ── Concerns (step 2) ───────────────────────────────────────────────────────
// Front-end only: the backend stores the picked values (/start) but has no
// list of them, so options can change here alone.
// Order is the order shown. A concern is listed only for the stages in `stages`.
const CONCERN_OPTIONS: { value: string; label: string; stages: readonly AssessmentStage[] }[] = [
  { value: "not_ready_for_launch", label: "Not be ready for launch?", stages: ["idea", "building"] },
  { value: "no_users", label: "Struggle to get users?", stages: ["idea", "building", "mvp"] },
  { value: "get_hacked", label: "Get hacked?", stages: ["building", "mvp", "scaling"] },
  { value: "break_on_features", label: "Break when you add features?", stages: ["idea", "building", "mvp", "scaling"] },
  { value: "go_down_silently", label: "Go down silently?", stages: ["mvp", "scaling"] },
  { value: "slow_with_users", label: "Slow down with a lot of users?", stages: ["idea", "scaling"] },
  { value: "cost_too_much", label: "Cost too much to run?", stages: ["idea", "mvp", "scaling"] },
  { value: "no_revenue", label: "Not generate revenue?", stages: ["idea", "building", "mvp"] },
  { value: "leak_user_data", label: "Leak your users' data?", stages: ["idea", "mvp", "scaling"] },
  { value: "fail_enterprise_review", label: "Fail an enterprise review?", stages: ["idea", "building", "mvp", "scaling"] },
  { value: "messy_for_ai", label: "Get too messy for AI to handle?", stages: ["building", "mvp", "scaling"] },
  { value: "lose_data", label: "Lose data with no backup?", stages: ["scaling"] },
  { value: "fail_compliance", label: "Be out of compliance (GDPR, HIPAA, SOC 2)?", stages: ["idea", "mvp", "scaling"] },
  { value: "risky_ai", label: "Give wrong or risky AI answers?", stages: ["building", "mvp", "scaling"] },
  { value: "ship_slowly", label: "Ship features too slowly?", stages: ["scaling"] },
  { value: "churning_users", label: "Lose users after signup?", stages: ["scaling"] },
  { value: "hard_to_use", label: "Become hard to use over time?", stages: ["scaling"] },
  { value: "glitch_on_mobile", label: "Glitch on mobile?", stages: ["building", "mvp"] },
  { value: "hard_to_hand_off", label: "Be hard to hand to a new developer?", stages: ["building"] },
  { value: "investor_diligence", label: "Fail investor due diligence?", stages: ["idea", "building", "mvp"] },
  { value: "bad_reviews", label: "Get bad reviews?", stages: ["mvp"] },
  { value: "bots_and_spam", label: "Get abused by bots or spammers?", stages: ["scaling"] },
  { value: "vendor_locked", label: "Get vendor locked?", stages: ["scaling"] },
  { value: "nobody_will_pay", label: "Solve a problem nobody will pay for?", stages: ["idea", "building"] },
  { value: "miss_user_needs", label: "Miss what users actually need?", stages: ["idea", "building", "mvp"] },
  { value: "confusing_for_new_users", label: "Be unintuitive for new users?", stages: ["building", "mvp"] },
];

function concernsForStage(stage: string | undefined) {
  return CONCERN_OPTIONS.filter((option) => !!stage && option.stages.includes(stage as AssessmentStage));
}

export function concernsQuestion(stage: AnswerValue | undefined): Question {
  return {
    id: "concerns",
    text: "Are you worried your app will...",
    type: "multi",
    required: true,
    options: concernsForStage(typeof stage === "string" ? stage : undefined).map(({ value, label }) => ({ value, label })),
  };
}

// The picked concerns that still apply to `stage`. Changing the stage drops
// the ones it doesn't list.
export function concernsOf(v: AnswerValue | undefined, stage: string): string[] {
  const allowed = new Set(concernsForStage(stage).map((option) => option.value));
  if (!Array.isArray(v)) return [];
  return v.filter((item) => allowed.has(item));
}

// ── Wizard wording ──────────────────────────────────────────────────────────
// How the wizard words some intro questions, and company is required there.
const WIZARD_LABELS: Record<string, string> = {
  intro_company: "Which company do you work for?",
  intro_name: "What's your name?",
};

export function wizardQuestion(q: Question): Question {
  const text = WIZARD_LABELS[q.id];
  if (q.id === "intro_company") return { ...q, text: text ?? q.text, required: true };
  if (!text) return q;
  return { ...q, text };
}
