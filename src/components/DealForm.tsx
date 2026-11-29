import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type {
  CalendarSubmitData,
  FormData,
  FormStep,
} from "./utils/interfaces";
import { formStepFromPage, pageFromFormStep } from "./utils/formPage";
import { ContactForm } from "./forms/contact-form";
import { CompanyDetailsForm } from "./forms/company-details-form";
import { ProductIdeaForm } from "./forms/product-idea-form";
import { SuccessMessage } from "./utils/success-message";
import AnimatedStepper from "./utils/animated-stepper";
import CalendlyBooking, { type Slot } from "./utils/CalendlyBooking";
import { useApp } from "../lib/AppProvider";
import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../lib/supabaseFunctionsUrl";
import { trackMetaPixel } from "../lib/metaPixel";

type AvailabilityResponse = {
  timezone: string;
  days: Record<string, Slot[]>;
};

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
  const setCurrentStep = (step: FormStep) => {
    if (controlled) onPageChange(pageFromFormStep(step));
    else setUncontrolledStep(step);
  };
  const { leadEmail } = useApp();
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
    selectedDate: "",
    selectedTime: { start: "", end: "" },
    scheduling_url: "",
    redirect_url: "",
    build_scale: "build",
  });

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
      const res = await fetch(supabaseFunctionsUrl("update-lead"), {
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

  const setBuildScale = (value: "build" | "scale") => {
    setFormData((prev) => ({
      ...prev,
      build_scale: value,
    }));
  };

  return (
    <main
      data-header="light"
      className="min-h-[88vh] bg-background px-6 pb-24 pt-28 font-body text-foreground"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
        <AnimatedStepper
          currentStep={stepIndex}
          totalSteps={5}
          setCurrentStep={setCurrentStep}
        />

        {currentStep === "contact" && (
          <ContactForm
            setCurrentStep={setCurrentStep}
            name={formData.name}
            email={formData.email}
            company={formData.companyName}
            role={formData.role}
            stage={formData.stage}
            setName={(v) => setFormData((p) => ({ ...p, name: v }))}
            setEmail={(v) => setFormData((p) => ({ ...p, email: v }))}
            setCompany={(v) => setFormData((p) => ({ ...p, companyName: v }))}
            setRole={(v) => setFormData((p) => ({ ...p, role: v }))}
            setStage={(v) => setFormData((p) => ({ ...p, stage: v }))}
          />
        )}

        {currentStep === "product" && (
          <ProductIdeaForm
            setCurrentStep={setCurrentStep}
            productIdea={formData.productIdea}
            setProductIdea={(value) =>
              setFormData((p) => ({ ...p, productIdea: value }))
            }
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
            setBuildScale={setBuildScale}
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
