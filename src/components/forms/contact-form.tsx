"use client";

import { useState } from "react";
import type { ContactFormProps } from "../utils/types";
import { trackMetaPixel } from "../../lib/metaPixel";
import { QuestionField } from "../technical-review/QuestionField";
import { missingRequired, pageError } from "../technical-review/conditions";
import type { AnswerValue, Question } from "../technical-review/types";
import { continueButtonClass } from "../landing/components/NextFormButton";
import { phAttrs } from "../../lib/posthog";

// Same first page as /assessment (checklist intro).
const INTRO_QUESTIONS: Question[] = [
  {
    id: "intro_email",
    text: "Email",
    type: "email",
    required: true,
    placeholder: "bob@example.com",
  },
  {
    id: "intro_name",
    text: "Name",
    type: "text",
    required: true,
    placeholder: "Bob Smith",
  },
  {
    id: "intro_company",
    text: "Company",
    type: "text",
    required: false,
    placeholder: "Acme Inc.",
  },
  {
    id: "intro_role",
    text: "Which role best describes you?",
    type: "single",
    required: true,
    options: [
      { value: "founder", label: "Founder" },
      { value: "cto", label: "CTO / Head of Engineering" },
      { value: "engineer", label: "Architect / SWE" },
      { value: "product", label: "Product Owner / PM" },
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

  const setAnswer = (id: string, value: AnswerValue) => {
    const text = typeof value === "string" ? value : "";
    if (id === "intro_email") setEmail(text);
    else if (id === "intro_name") setName(text);
    else if (id === "intro_company") setCompany(text);
    else if (id === "intro_role") setRole(text);
  };

  const validation = showMissing ? pageError(INTRO_QUESTIONS, answers) : null;
  const missing = new Set(showMissing ? missingRequired(INTRO_QUESTIONS, answers) : []);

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
        <p className="text-sm uppercase tracking-[0.2em]">A quick introduction</p>
        <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
          Tell us about yourself
        </h1>
        <p className="text-body text-text/75">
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
            missing={missing.has(question.id)}
            invalid={question.id === "intro_email" && validation === "Please enter a valid email."}
            phStep="contact"
            phPrefix="landing"
          />
        ))}
      </fieldset>

      {validation && (
        <p role="alert" className="text-smalltext text-red-400">
          {validation}
        </p>
      )}

      <div className="flex w-full items-center">
        <button
          type="submit"
          disabled={saving}
          className={`${continueButtonClass} ml-auto`}
          {...phAttrs("landing-contact-continue", "Continue", "contact")}
        >
          {saving ? "Saving..." : "Continue"}
        </button>
      </div>
    </form>
  );
}
