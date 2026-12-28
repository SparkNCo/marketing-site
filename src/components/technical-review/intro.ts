// /assessment's first page (SPA-785): hardcoded, so everything up to the
// email loads without a call to the backend. Keep the IDs, option values and
// required flags in step with the technical-review function
// (engine/catalog.ts INTRO and STAGE_QUESTION): /start and /intro check them.
import type { Question } from "./types";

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
      { value: "idea", label: "Concept: Brainstorming and product-market fit" },
      { value: "building", label: "Prototype: Initial development and testing" },
      { value: "mvp", label: "MVP: Iterating on feedback from early users" },
      { value: "scaling", label: "Product: Growing userbase and requirements" },
    ],
  },
];

export const INTRO_PAGE = {
  title: "Find the gaps in your product",
  copy: "Start with the basics. Next you'll get a checklist tailored to your product, to answer at your own pace.",
  questions: INTRO_QUESTIONS,
};
