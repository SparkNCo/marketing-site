import type { FormStep } from "./interfaces";

export type ContactFormProps = Readonly<{
  setCurrentStep: (step: FormStep) => void;
  name: string;
  email: string;
  company: string;
  role: string;
  stage: string;
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  setCompany: (v: string) => void;
  setRole: (v: string) => void;
  setStage: (v: string) => void;
}>;

export type CompanyDetailsFormProps = Readonly<{
  currentStep: string;
  setCurrentStep: (step: FormStep) => void;
  budgetRange: [number, number];
  setBudgetRange: (value: [number, number]) => void;
  setBuildScale: (value: "build" | "scale") => void;
}>;
