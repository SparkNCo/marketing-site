import type { FormStep } from "./interfaces";

export const FORM_STEPS: FormStep[] = [
  "contact",
  "product",
  "company",
  "calendar",
  "success",
];

export const FORM_PAGE_COUNT = FORM_STEPS.length;

/** 0 means the landing page. 1–5 are form steps. */
export function parseFormPage(value: string | null | undefined): number {
  if (!value || !/^[1-9]\d*$/.test(value)) return 0;
  return Math.min(Number(value), FORM_PAGE_COUNT);
}

export function formStepFromPage(page: number): FormStep {
  const index = Math.min(Math.max(page, 1), FORM_PAGE_COUNT) - 1;
  return FORM_STEPS[index];
}

export function pageFromFormStep(step: FormStep): number {
  const index = FORM_STEPS.indexOf(step);
  return index === -1 ? 1 : index + 1;
}
