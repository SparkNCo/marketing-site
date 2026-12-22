// SPA-782: PostHog attributes on what people click in the homepage intake and
// /assessment, and an event each time one of their steps is shown.
// PostHog itself is the snippet in components/posthog.astro (window.posthog);
// autocapture sends the data-ph-capture-attribute-* values with each click.
import { useEffect } from "react";

type PostHog = { capture?: (event: string, properties?: Record<string, unknown>) => void };

export type PhFlow = "landing" | "assessment";

// Typed values that are personal data: never sent to PostHog.
const PERSONAL = new Set(["intro_email", "intro_name", "intro_company", "name", "email", "company", "phone", "first_name", "last_name"]);

/** On anything clickable: a unique id, its text and the step it's in. */
export function phAttrs(id: string, action: string, step: string) {
  return {
    id,
    "data-ph-capture-attribute-action": action,
    "data-ph-capture-attribute-step": step,
  };
}

/**
 * On an input, textarea or select: the same, plus data-ph-capture-value,
 * which makes PostHog send what's typed in it ($input_value on the change
 * event, posthog-js PR #5269). It's a marker: only its presence counts, and
 * the value goes out as typed, so personal data fields never get it
 * (`field`: the question or form field name).
 */
export function phInputAttrs(id: string, label: string, step: string, field: string) {
  return {
    ...phAttrs(id, label, step),
    ...(PERSONAL.has(field) ? {} : { "data-ph-capture-value": "" }),
  };
}

/** "assessment_step_viewed" each time a step is shown. */
export function useStepViewed(flow: PhFlow, stepIndex: number, stepName: string | null) {
  useEffect(() => {
    if (stepName == null) return;
    (globalThis as { posthog?: PostHog }).posthog?.capture?.("assessment_step_viewed", {
      step: stepIndex + 1,
      step_name: stepName,
      flow,
    });
  }, [flow, stepIndex, stepName]);
}

/** A stable id fragment from an option value or label. */
export const phSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
