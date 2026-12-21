import type { EngagementPath, IntakePath } from "../landing/engagementPath";

export interface BudgetRange {
  min: number;
  max: number;
}

export interface FormData {
  name: string;
  email: string;
  companyName: string;
  industry: string;
  role: string;
  stage: string;
  monthlybudget: {
    min: number;
    max: number;
  };
  estimateTimeline: {
    min: number;
    max: number;
  };
  mode: string;
  productIdea: string;
  currentState: string;
  selectedDate: string;
  selectedTime: {
    start: string;
    end: string;
  };
  scheduling_url: string;
  redirect_url: string;
  build_scale: "build" | "scale";
  // SPA-411: the lead's time zone, from the browser (for the booking and
  // the reminder emails).
  timeZone?: string;
}

export type FeaturesFormProps = Readonly<{
  onSubmit: () => void;
}>;

export type DealFormProps = Readonly<{
  onSubmit?: (data: FormData) => void;
}>;

export type CalendarSubmitData = {
  selectedDate: string;
  selectedTime: string;
  selectedStartTime: string;
  selectedEndTime: string;
  scheduling_url: string;
};

export interface FormIslandProps {
  initialStep: FormStage;
  submissionId: string;
  page?: number;
  onPageChange?: (page: number) => void;
  path?: IntakePath;
}

export interface LandingIslandProps {
  mode: "index" | "form";
  goToFormSlide: () => void;
  goToFormFade: () => void;
  goToFormCover?: () => void;
  selectedPath?: EngagementPath | null;
  onSelectPath?: (path: EngagementPath) => void;
  bannerHeight?: number;
}

export interface HeroSectionProps {
  setMode?: (mode: "index" | "form") => void;
  initialStep?: FormStage;
  submissionId?: string;
  leadEmail: string;
  setLeadEmail: (email: string) => void;
}

export interface ProposalIslandProps {
  mode: string;
  passcode?: string;
}

export type FormStage = "initial" | "features";

export type FormStep =
  | "contact"
  | "company"
  | "product"
  | "calendar"
  | "success";
