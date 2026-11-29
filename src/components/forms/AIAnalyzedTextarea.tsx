"use client";

import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../../lib/supabaseFunctionsUrl";
import { useEffect, useMemo, useRef, useState } from "react";
import { debounce } from "@tanstack/pacer";

type AIResponse = {
  audience: boolean;
  problem: boolean;
  idea: boolean;
  stage: boolean;
};

type Props = {
  value: string;
  onChange: (value: string) => void;
  endpoint: string;
  onAnalysis: (data: AIResponse) => void;
  placeholder?: string;
  minLength?: number;
  wait?: number;
  readOnly?: boolean;
  className?: string;
};

export function AIAnalyzedTextarea({
  value,
  onChange,
  endpoint,
  onAnalysis,
  placeholder = "Describe your idea...",
  minLength = 20,
  wait = 500,
  readOnly = false,
  className = "",
}: Readonly<Props>) {
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const onAnalysisRef = useRef(onAnalysis);
  onAnalysisRef.current = onAnalysis;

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
            onAnalysisRef.current({
              audience: false,
              problem: false,
              idea: false,
              stage: false,
            });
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

            const data: AIResponse = await res.json();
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

  return (
    <div className="relative">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        disabled={readOnly}
        className={`w-full min-h-48 bg-secondary p-4 text-body focus:outline-none focus:ring-2 focus:ring-primary resize-none disabled:cursor-default disabled:opacity-70 ${className}`}
      />

      {showSpinner && (
        <div className="absolute bottom-2 right-3 mb-2">
          {/* Spinner */}
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
