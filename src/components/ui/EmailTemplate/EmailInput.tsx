"use client";

import React, { useState } from "react";
import PrimaryButton from "../primary-button";
import { useApp } from "../../../lib/AppProvider";
import { trackMetaPixel } from "../../../lib/metaPixel";
import { phAttrs } from "../../../lib/posthog";

interface EmailCaptureProps {
  onValidSubmit?: (email: string) => void;
  label?: string;
  containerClassName?: string;
  inputWrapperClassName?: string;
  buttonClassName?: string;
  // SPA-782: the start of its ids, and its step, for PostHog. The email
  // itself is never sent to PostHog.
  phId?: string;
  phStep?: string;
}

const EmailCapture: React.FC<EmailCaptureProps> = ({
  onValidSubmit,
  label,
  containerClassName = "",
  inputWrapperClassName = "",
  buttonClassName = "",
  phId = "landing-email-capture",
  phStep = "home",
}) => {
  const { leadEmail, setLeadEmail, setLeadId } = useApp();

  const [email, setEmail] = useState(leadEmail || "");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  // One id for the label (SPA-764) and PostHog (SPA-782).
  const inputId = `${phId}-email`;
  const errorId = `${inputId}-error`;

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = () => {
    const cleanEmail = email.trim();

    if (!isValidEmail(cleanEmail)) {
      setError("Please enter a valid email");
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    setError("");

    // ✅ Save globally
    setLeadEmail(cleanEmail);
    const leadId = crypto.randomUUID();
    setLeadId(leadId);

    // ✅ 🚀 IMMEDIATE navigation / UI change
    onValidSubmit?.(cleanEmail);

    trackMetaPixel("Lead");
  };

  return (
    <div className={`flex flex-col ${containerClassName}`}>
      {label && (
        <h2 className="text-base font-bold mb-3 text-body lg:text-heading2 ">
          {label}
        </h2>
      )}

      <div
        className={`
          flex items-center bg-text shadow-md
          ${shake ? "animate-shake" : ""}
          ${error ? "border border-red-500" : ""}
          ${inputWrapperClassName}
        `}
      >
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          type="email"
          autoComplete="email"
          aria-required="true"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          placeholder="Enter your email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          className="flex-1 bg-white px-4 py-3 outline-none text-text text-body placeholder:text-text/75"
          {...phAttrs(`${phId}-email`, "Enter your email", phStep)}
        />
      </div>

      <p
        id={errorId}
        role="alert"
        className={`
          text-red-500 text-smalltext mt-2 min-h-[20px]
          transition-opacity duration-200
          ${error ? "opacity-100" : "opacity-0"}
        `}
      >
        {error}
      </p>

      <PrimaryButton
        onClick={handleSubmit}
        disabled={!email.trim()}
        className={`mt-4 ${buttonClassName}`}
        phProps={phAttrs(`${phId}-submit`, "Let’s Go", phStep)}
      >
        Let’s Go
      </PrimaryButton>
    </div>
  );
};

export default EmailCapture;
