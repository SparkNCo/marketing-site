"use client";

import { useState } from "react";
import type { ContactFormProps } from "../utils/types";
import { trackMetaPixel } from "../../lib/metaPixel";
import { QuestionField } from "../technical-review/QuestionField";
import { fieldError, missingRequired, pageError } from "../technical-review/conditions";
import type { AnswerValue, Question } from "../technical-review/types";
import { continueButtonClass } from "../landing/components/NextFormButton";

// Same first page as /assessment (checklist intro).
const INTRO_QUESTIONS: Question[] = [
  {
    id: "intro_email",
    text: "Where should we send your personalized report?",
    type: "email",
    required: true,
    placeholder: "bob@example.com",
  },
  {
    id: "intro_name",
    text: "Your name",
    type: "text",
    required: true,
    placeholder: "Bob Smith",
  },
  {
    id: "intro_company",
    text: "Company name",
    type: "text",
    required: false,
    placeholder: "Acme Inc.",
  },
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
];

export function ContactForm({
  setCurrentStep,
  name,
  email,
  company,
  role,
  saving = false,
  setName,
  setEmail,
  setCompany,
  setRole,
}: ContactFormProps) {
  const [showMissing, setShowMissing] = useState(false);

  const answers = {
    intro_email: email,
    intro_name: name,
    intro_company: company,
    intro_role: role,
  };

  // Fields whose own error shows as soon as their value is invalid: once
  // they've left the field (so the first keystrokes of an email aren't
  // flagged), or from the start when the value arrived already set (the
  // email captured on the landing). From then on it follows every change.
  const [touched, setTouched] = useState<Set<string>>(
    () => new Set(Object.entries(answers).filter(([, v]) => v.trim() !== "").map(([id]) => id)),
  );
  const touch = (id: string) => setTouched((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));

  const setAnswer = (id: string, value: AnswerValue) => {
    const text = typeof value === "string" ? value : "";
    if (id === "intro_email") setEmail(text);
    else if (id === "intro_name") setName(text);
    else if (id === "intro_company") setCompany(text);
    else if (id === "intro_role") setRole(text);
  };

  const validation = showMissing ? pageError(INTRO_QUESTIONS, answers) : null;
  const missing = new Set(showMissing ? missingRequired(INTRO_QUESTIONS, answers) : []);
  // An invalid value's message under its field; after Continue, every field's.
  const errorOf = (q: Question) =>
    showMissing || touched.has(q.id) ? fieldError(q, answers[q.id as keyof typeof answers]) : null;

  const handleNext = () => {
    const error = pageError(INTRO_QUESTIONS, answers);
    if (error) {
      setShowMissing(true);
      const first = missingRequired(INTRO_QUESTIONS, answers)[0];
      if (first) document.getElementById(`q-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    trackMetaPixel("CompleteRegistration");
    setCurrentStep("product");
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
        <p className="text-sm uppercase tracking-[0.2em] text-primary">A quick introduction</p>
        <h1 className="text-heading1 font-bold leading-tight text-foreground md:text-[48px]">
          Tell us about yourself
        </h1>
        <p className="text-body text-foreground/85">
          Just a few details to get you started.
        </p>
      </header>

      <fieldset className="space-y-8">
        {INTRO_QUESTIONS.map((question) => (
          <QuestionField
            key={question.id}
            question={question}
            answers={answers}
            onChange={setAnswer}
            onBlur={touch}
            missing={missing.has(question.id)}
            error={errorOf(question)}
          />
        ))}
      </fieldset>

      {/* The page-level message, after Continue. An invalid email's own
          message is already under the field, so it isn't repeated here. */}
      {validation && missing.size > 0 && (
        <p role="alert" className="text-smalltext text-red-400">
          {validation}
        </p>
      )}

      <div className="flex w-full items-center">
        <button type="submit" disabled={saving} className={`${continueButtonClass} ml-auto`}>
          {saving ? "Saving..." : "Continue"}
        </button>
      </div>
    </form>
  );
}
