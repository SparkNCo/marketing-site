"use client";

import React, { useId, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import PrimaryButton from "../primary-button";
import { useApp } from "../../../lib/AppProvider";
import { trackMetaPixel } from "../../../lib/metaPixel";
import { startLead } from "../../../lib/leadProgress";

interface EmailCaptureProps {
  onValidSubmit?: (email: string) => void;
  label?: string;
  containerClassName?: string;
  inputWrapperClassName?: string;
  buttonClassName?: string;
}

const EmailCapture: React.FC<EmailCaptureProps> = ({
  onValidSubmit,
  label,
  containerClassName = "",
  inputWrapperClassName = "",
  buttonClassName = "",
}) => {
  const { leadEmail, setLeadEmail, setLeadId } = useApp();
  // Several of these are on the landing at once: each its own error's id.
  const errorId = useId();

  const [email, setEmail] = useState(leadEmail || "");
  // When the error shows: from the first time they leave the field (so the
  // first keystrokes of an email aren't flagged) or press Let's Go, and from
  // the start when the email arrived already set (captured earlier). From
  // then on it follows every change: a valid email clears it.
  const [touched, setTouched] = useState(() => !!(leadEmail ?? "").trim());
  const [submitted, setSubmitted] = useState(false);
  const [shake, setShake] = useState(false);

  const submitMutation = useMutation({
    mutationFn: async ({ email, leadId }: { email: string; leadId: string }) => {
      await startLead(leadId, email);
    },
    onError: (err) => {
      console.error(err);
      // Optional: you can show a toast instead of blocking UX
    },
  });

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const cleanEmail = email.trim();
  // An empty field is only an error once they've tried to go on with it.
  const showError = !isValidEmail(cleanEmail) && (submitted || (touched && cleanEmail !== ""));
  const error = showError ? "Please enter a valid email" : "";

  const handleSubmit = () => {
    setSubmitted(true);

    if (!isValidEmail(cleanEmail)) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    // ✅ Save globally
    setLeadEmail(cleanEmail);
    const leadId = crypto.randomUUID();
    setLeadId(leadId);

    // ✅ 🚀 IMMEDIATE navigation / UI change
    onValidSubmit?.(cleanEmail);

    trackMetaPixel("Lead");
    // ✅ Fire request in background (don't block UX)
    submitMutation.mutate({ email: cleanEmail, leadId });
  };

  return (
    <div className={`flex flex-col ${containerClassName}`}>
      {label && (
        <h2 className="text-background font-bold mb-3 text-body lg:text-heading2 ">
          {label}
        </h2>
      )}

      <div
        className={`
          flex items-center bg-foreground shadow-md
          ${shake ? "animate-shake" : ""}
          ${error ? "border border-red-500" : ""}
          ${inputWrapperClassName}
        `}
      >
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          aria-invalid={showError || undefined}
          aria-describedby={showError ? errorId : undefined}
          className="flex-1 px-4 py-3 outline-none text-background text-body "
        />
      </div>

      <p
        id={errorId}
        role={showError ? "alert" : undefined}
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
        disabled={submitMutation.isPending || !email.trim()}
        className={`mt-4 ${buttonClassName}`}
      >
        {submitMutation.isPending ? "Sending..." : "Let’s Go"}
      </PrimaryButton>
    </div>
  );
};

export default EmailCapture;
