"use client";

import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../../lib/supabaseFunctionsUrl";
import { useEffect, useMemo, useRef, useState } from "react";
import { debounce } from "@tanstack/pacer";

type Props<T extends Record<string, boolean>> = {
  value: string;
  onChange: (value: string) => void;
  endpoint: string;
  emptyAnalysis: T;
  onAnalysis: (data: T) => void;
  placeholder?: string;
  minLength?: number;
  wait?: number;
  readOnly?: boolean;
  className?: string;
  rows?: number;
  id?: string;
  required?: boolean;
  describedBy?: string;
  // SPA-782: PostHog attributes for the textarea (lib/posthog).
  phProps?: Record<string, string>;
};

export function AIAnalyzedTextarea<T extends Record<string, boolean>>({
  value,
  onChange,
  endpoint,
  emptyAnalysis,
  onAnalysis,
  placeholder = "Describe your idea...",
  minLength = 50,
  wait = 500,
  readOnly = false,
  className = "",
  rows,
  id,
  required = false,
  describedBy,
  phProps,
}: Readonly<Props<T>>) {
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const onAnalysisRef = useRef(onAnalysis);
  const emptyAnalysisRef = useRef(emptyAnalysis);
  onAnalysisRef.current = onAnalysis;
  emptyAnalysisRef.current = emptyAnalysis;

  // Detect typing (true while user is actively typing)
  useEffect(() => {
    setIsTyping(true);

    const timeout = setTimeout(() => {
      setIsTyping(false);
    }, wait);

    return () => clearTimeout(timeout);
  }, [value, wait]);

  const debouncedAnalyze = useMemo(
    () =>
      debounce(
        async (text: string) => {
          if (!text.trim() || text.length < minLength) {
            onAnalysisRef.current(emptyAnalysisRef.current);
            return;
          }

          try {
            setLoading(true);

            const res = await fetch(
              supabaseFunctionsUrl(endpoint.replace(/^\//, "")),
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  ...supabaseFunctionsAuthHeaders(),
                },
                body: JSON.stringify({ message: text }),
              },
            );

            if (!res.ok) throw new Error("AI request failed");

            const data: T = await res.json();
            onAnalysisRef.current(data);
          } catch (err) {
            console.error(err);
          } finally {
            setLoading(false);
          }
        },
        { wait },
      ),
    [endpoint, minLength, wait],
  );

  useEffect(() => {
    debouncedAnalyze(value);
  }, [value, debouncedAnalyze]);

  const showSpinner = loading || isTyping;
  const characterCount = value.length;
  const meetsMinLength = characterCount >= minLength;

  return (
    <div className="relative">
      <textarea
        id={id}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        disabled={readOnly}
        rows={rows}
        {...phProps}
        className={`w-full min-h-48 bg-white px-4 pt-4 pb-8 text-body focus:outline-none focus:ring-2 focus:ring-accentOne resize-none disabled:cursor-default disabled:opacity-70 ${className}`}
      />

      <div className="pointer-events-none absolute bottom-2 right-3 flex items-center gap-2">
        {showSpinner ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-accentOne border-t-transparent" />
        ) : null}
        <span
          className={`text-xs tabular-nums ${meetsMinLength ? "text-accentOne" : "text-text/75"}`}
          aria-live="polite"
        >
          {characterCount}/{minLength}
        </span>
      </div>
    </div>
  );
}
