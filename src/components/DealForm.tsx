import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type {
  CalendarSubmitData,
  FormData,
  FormStep,
} from "./utils/interfaces";
import { FORM_STEPS, formStepFromPage, pageFromFormStep } from "./utils/formPage";
import { ContactForm } from "./forms/contact-form";
import { CompanyDetailsForm } from "./forms/company-details-form";
import { ProductIdeaForm } from "./forms/product-idea-form";
import { SuccessMessage } from "./utils/success-message";
import AnimatedStepper from "./utils/animated-stepper";
import CalendlyBooking, { type Slot } from "./utils/CalendlyBooking";
import { useApp } from "../lib/AppProvider";
import { saveLeadProgress, type LeadFeature, type LeadProgressFields } from "../lib/leadProgress";
import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../lib/supabaseFunctionsUrl";
import { trackMetaPixel } from "../lib/metaPixel";

type AvailabilityResponse = {
  timezone: string;
  days: Record<string, Slot[]>;
};

function filled(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Idea and building are new products. MVP and scaling are existing products. */
function buildScaleForStage(stage: string): "build" | "scale" {
  return stage === "mvp" || stage === "scaling" ? "scale" : "build";
}

function progressForStep(step: FormStep, data: FormData): LeadProgressFields {
  const fields: LeadProgressFields = {};
  const name = filled(data.name);
  const email = filled(data.email);
  const company = filled(data.companyName);
  const role = filled(data.role);
  const stage = filled(data.stage);
  if (name) fields.first_name = name;
  if (email) fields.email = email;
  if (company) fields.company = company;
  if (role) fields.role = role;
  if (stage) {
    fields.stage = stage;
    fields.build_scale = buildScaleForStage(stage);
  }

  if (step === "product" || step === "company") {
    const description = filled(data.productIdea);
    if (description) fields.description = description;
  }

  if (step === "company") {
    fields.budget_min = data.monthlybudget.min;
    fields.budget_max = data.monthlybudget.max;
    fields.estimateTime_min = data.estimateTimeline.min;
    fields.estimateTime_max = data.estimateTimeline.max;
    fields.build_scale = buildScaleForStage(data.stage);
    if (fields.build_scale === "scale") {
      const currentState = filled(data.currentState);
      if (currentState) fields.discovery_state = currentState;
    }
  }

  return fields;
}

function leadSaveInput(
  data: FormData,
  step: FormStep,
  leadId: string,
  fallbackEmail: string,
  features: LeadFeature[],
) {
  const email = filled(data.email) ?? filled(fallbackEmail);
  if (!email) return null;
  const fields = { ...progressForStep(step, data), email };
  if (step === "company" && fields.build_scale === "build") {
    fields.features = features;
  }
  return {
    email,
    id: leadId || crypto.randomUUID(),
    fields,
  };
}

export default function DealForm({
  page,
  onPageChange,
}: {
  page?: number;
  onPageChange?: (page: number) => void;
}) {
  const [uncontrolledStep, setUncontrolledStep] = useState<FormStep>("contact");
  const controlled = typeof onPageChange === "function";
  const currentStep = controlled
    ? formStepFromPage(page ?? 1)
    : uncontrolledStep;
  const { leadEmail, leadId, setLeadId } = useApp();
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: leadEmail || "",
    companyName: "",
    industry: "",
    role: "",
    stage: "",
    monthlybudget: { min: 200, max: 20000 },
    estimateTimeline: { min: 1, max: 24 },
    mode: "",
    productIdea: "",
    currentState: "",
    selectedDate: "",
    selectedTime: { start: "", end: "" },
    scheduling_url: "",
    redirect_url: "",
    build_scale: "build",
  });
  const [features, setFeatures] = useState<LeadFeature[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const buildScale = buildScaleForStage(formData.stage);
  const setCurrentStep = (step: FormStep) => {
    if (saving) return;
    const from = FORM_STEPS.indexOf(currentStep);
    const to = FORM_STEPS.indexOf(step);
    const go = () => {
      if (controlled) onPageChange(pageFromFormStep(step));
      else setUncontrolledStep(step);
    };
    if (to <= from || currentStep === "calendar") {
      go();
      return;
    }

    const save = leadSaveInput(formData, currentStep, leadId, leadEmail, features);
    if (!save) {
      go();
      return;
    }
    if (save.id !== leadId) setLeadId(save.id);

    setSaving(true);
    setSaveError(null);
    void saveLeadProgress(save.id, save.email, save.fields)
      .then((result) => {
        if (result.features) {
          setFeatures(
            result.features.map((feature) => ({
              ...feature,
              id: feature.id || crypto.randomUUID(),
            })),
          );
        }
        if (formData.stage) {
          setFormData((prev) => ({ ...prev, build_scale: buildScaleForStage(prev.stage) }));
        }
        go();
      })
      .catch((error) => {
        console.error(error);
        setSaveError("We couldn't save your answers. Please try again.");
      })
      .finally(() => setSaving(false));
  };

  const availabilityQuery = useQuery({
    queryKey: ["calendly-availability"],
    queryFn: async (): Promise<AvailabilityResponse> => {
      const now = new Date();

      const start = new Date(now);
      start.setDate(start.getDate() + 1);
      start.setHours(0, 0, 0, 0);

      const end = new Date(now);
      end.setDate(end.getDate() + 5);
      end.setHours(23, 59, 59, 999);

      const res = await fetch(
        `/api/calendly/availability?` +
          new URLSearchParams({
            eventSlug: "discovery",
            start: start.toISOString(),
            end: end.toISOString(),
          }),
      );

      if (!res.ok) {
        throw new Error("Failed to load availability");
      }

      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });

  const submitMutation = useMutation({
    mutationFn: async (finalData: FormData) => {
      const res = await fetch(supabaseFunctionsUrl("confirm-consult"), {
        method: "POST",
        headers: { "Content-Type": "application/json", ...supabaseFunctionsAuthHeaders() },
        body: JSON.stringify(finalData),
      });

      if (!res.ok) {
        throw new Error("Failed to submit");
      }

      return res.json();
    },
    onSuccess: (_data, finalData) => {
      setFormData(finalData);
      setCurrentStep("success");
    },
    onError: (err) => {
      console.error(err);
    },
  });

  const handleCalendarSubmit = (data: CalendarSubmitData) => {
    const redirectUrl =
      process.env.NODE_ENV === "development"
        ? "http://localhost:4321"
        : "https://buildwithspark.co";

    const finalData: FormData = {
      ...formData,
      selectedDate: data.selectedDate,
      selectedTime: {
        start: data.selectedStartTime,
        end: data.selectedEndTime,
      },
      scheduling_url: data.scheduling_url,
      redirect_url: redirectUrl,
    };

    trackMetaPixel("Schedule");
    submitMutation.mutate(finalData);
  };

  const stepIndex = [
    "contact",
    "product",
    "company",
    "calendar",
    "success",
  ].indexOf(currentStep);

  return (
    <main
      data-header="light"
      className="min-h-[88vh] bg-background px-6 pb-24 pt-28 font-body text-foreground"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 pt-8">
        <AnimatedStepper
          currentStep={stepIndex}
          totalSteps={5}
          setCurrentStep={setCurrentStep}
        />
        {saveError && (
          <p role="alert" className="text-smalltext text-red-400">
            {saveError}
          </p>
        )}

        {currentStep === "contact" && (
          <ContactForm
            setCurrentStep={setCurrentStep}
            name={formData.name}
            email={formData.email}
            company={formData.companyName}
            role={formData.role}
            saving={saving}
            setName={(v) => setFormData((p) => ({ ...p, name: v }))}
            setEmail={(v) => setFormData((p) => ({ ...p, email: v }))}
            setCompany={(v) => setFormData((p) => ({ ...p, companyName: v }))}
            setRole={(v) => setFormData((p) => ({ ...p, role: v }))}
          />
        )}

        {currentStep === "product" && (
          <ProductIdeaForm
            setCurrentStep={setCurrentStep}
            productIdea={formData.productIdea}
            setProductIdea={(value) =>
              setFormData((p) => ({ ...p, productIdea: value }))
            }
            stage={formData.stage}
            setStage={(value) =>
              setFormData((prev) => ({
                ...prev,
                stage: value,
                build_scale: buildScaleForStage(value),
              }))
            }
            saving={saving}
          />
        )}

        {currentStep === "company" && (
          <CompanyDetailsForm
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            budgetRange={[
              formData.monthlybudget.min,
              formData.monthlybudget.max,
            ]}
            setBudgetRange={(value) =>
              setFormData((p) => ({
                ...p,
                monthlybudget: { min: value[0], max: value[1] },
              }))
            }
            timelineRange={[
              formData.estimateTimeline.min,
              formData.estimateTimeline.max,
            ]}
            setTimelineRange={(value) =>
              setFormData((p) => ({
                ...p,
                estimateTimeline: { min: value[0], max: value[1] },
              }))
            }
            buildScale={buildScale}
            features={features}
            setFeatures={setFeatures}
            currentState={formData.currentState}
            setCurrentState={(value) =>
              setFormData((prev) => ({ ...prev, currentState: value }))
            }
            saving={saving}
          />
        )}

        {currentStep === "calendar" && (
          <CalendlyBooking
            onSubmit={handleCalendarSubmit}
            onBack={() => setCurrentStep("company")}
            submitting={submitMutation.isPending}
            availability={availabilityQuery.data?.days ?? {}}
          />
        )}

        {currentStep === "success" && (
          <SuccessMessage />
        )}
      </div>
    </main>
  );
}
