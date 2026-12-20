"use client";

import { FeaturesCollection } from "./forms/features-collection";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  BUILD_TIPS,
  EMPTY_BUILD_ANALYSIS,
  EMPTY_SCALE_ANALYSIS,
  SCALE_TIPS,
  debounceEndpoint,
  type BuildAnalysis,
  type ScaleAnalysis,
} from "./forms/ideaAnalysis";
import { continueButtonClass } from "./landing/components/NextFormButton";
import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../lib/supabaseFunctionsUrl";

import { RangeSliderSection } from "./discorveryForm/RangeSliderSection";
import { AnalyzedTextareaSection } from "./discorveryForm/AnalyzedTextareaSection";
import type {
  DiscoveryFormProps,
  DiscoveryFormState,
} from "./discorveryForm/DiscoveryFormProps";
import type { Feature } from "./forms/SortableFeatureCard";
import type { RawDbFeature } from "./proposals/Proposal";

/** DB rows use `feature_name`/`integration_text`; the form's Feature type uses `title`/`integrations`. */
function mapDbFeature(raw: RawDbFeature, index: number): Feature {
  return {
    id: raw.id,
    title: raw.feature_name ?? "",
    feature_name: raw.feature_name,
    purpose: raw.purpose ?? "",
    description: raw.description ?? "",
    integrations: raw.integration_text ?? "",
    tech_constraints: raw.tech_constraints ?? "",
    sort_order: index,
  };
}

export default function DiscoveryForm({
  proposal,
  passcode,
  pageMode,
  setPageMode,
  readOnly = false,
  features,
  discoveryState: discoveryStateProp,
  formatted_date,
}: DiscoveryFormProps & {
  readOnly?: boolean;
  features?: RawDbFeature[];
  discoveryState?: DiscoveryFormState;
  formatted_date?: string;
}) {
  const mappedFeatures = useMemo(
    () => (features ?? []).map(mapDbFeature),
    [features],
  );

  const [state, setState] = useState<DiscoveryFormState | null>(
    discoveryStateProp ?? null,
  );

  const [analysis, setAnalysis] = useState<BuildAnalysis>(EMPTY_BUILD_ANALYSIS);

  const [currentStateAnalysis, setCurrentStateAnalysis] =
    useState<ScaleAnalysis>(EMPTY_SCALE_ANALYSIS);
  const [saving, setSaving] = useState(false);
  const isScale = proposal?.lead?.build_scale === "scale";

  useEffect(() => {
    if (discoveryStateProp) return;
    if (!proposal?.lead) return;
    setState({
      description: proposal.lead.description ?? "",
      estimateTime_min: proposal.lead.estimateTime_min ?? 1,
      estimateTime_max: proposal.lead.estimateTime_max ?? 6,
      budget_min: proposal.lead.budget_min ?? 1000,
      budget_max: proposal.lead.budget_max ?? 50000,
      formatted_date: proposal.lead.formatted_date ?? undefined,
      currentState: proposal.lead.discovery_state ?? "",
    });
  }, [proposal, discoveryStateProp, formatted_date]);

  const saveDiscovery = async () => {
    if (!state || !proposal?.lead_id) return;
    setSaving(true);
    try {
      const response = await fetch(supabaseFunctionsUrl("features"), {
        method: "POST",
        headers: { "Content-Type": "application/json", ...supabaseFunctionsAuthHeaders() },
        body: JSON.stringify({
          submission_id: passcode,
          features: [],
          proposal_id: proposal.proposal_id,
          discovery_state: state.currentState,
          estimateTime_min: Number(state.estimateTime_min),
          estimateTime_max: Number(state.estimateTime_max),
          budget_min: String(state.budget_min),
          budget_max: String(state.budget_max),
          description: state.description,
          lead_id: proposal.lead_id,
        }),
      });
      if (!response.ok) throw new Error("Failed to save");
      toast.success("Saved");
      setPageMode("waiting");
    } catch (error) {
      console.error(error);
      toast.error("Could not save");
    } finally {
      setSaving(false);
    }
  };

  if (!state) return null;

  const updateField =
    <K extends keyof DiscoveryFormState>(key: K) =>
    (value: DiscoveryFormState[K]) => {
      setState((prev) => (prev ? { ...prev, [key]: value } : prev));
    };

  const formatReadableDate = (isoDate?: string) => {
    if (!isoDate) return "No date";

    const date = new Date(isoDate);

    if (Number.isNaN(date.getTime())) return "Invalid date";

    return `${String(date.getDate()).padStart(2, "0")} - ${date
      .toLocaleString("en-US", { month: "short" })
      .toUpperCase()} - ${date.getFullYear()}`;
  };
  const callDate =
    state.formatted_date === ""
      ? formatReadableDate(formatted_date)
      : formatReadableDate(state.formatted_date);

  return (
    <section className="space-y-10 font-body text-text">
      <header className="space-y-3 pt-8">
        <p className="text-sm uppercase tracking-[0.2em] text-accentThree font-bold">Discovery</p>
        <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
          Before we meet
        </h1>
        <p className="text-body text-text/75">
          Add as much as you can before our call on{" "}
          <span className="font-semibold text-neutralOne">{callDate}</span>.
        </p>
      </header>

      <div className="space-y-10">
          {/* Description */}
          <AnalyzedTextareaSection
            title="Requirement Overview"
            value={state.description}
            onChange={updateField("description")}
            endpoint={debounceEndpoint("build")}
            analysis={analysis}
            setAnalysis={setAnalysis}
            tips={BUILD_TIPS}
            placeholder="Describe the main requirements..."
            readOnly={readOnly}
          />

          {/* Timeline + Budget (GRID on desktop) */}
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <RangeSliderSection
              title="Timeline"
              min={1}
              max={24}
              step={1}
              value={[state.estimateTime_min, state.estimateTime_max]}
              onChange={([min, max]) => {
                updateField("estimateTime_min")(min);
                updateField("estimateTime_max")(max);
              }}
              format={(v) => `${v} Months`}
              readOnly={readOnly}
            />

            <RangeSliderSection
              title="Budget"
              min={1000}
              max={50000}
              step={5000}
              value={[state.budget_min, state.budget_max]}
              onChange={([min, max]) => {
                updateField("budget_min")(min);
                updateField("budget_max")(max);
              }}
              format={(v) => `$${v.toLocaleString()}`}
              readOnly={readOnly}
            />
          </div>

          {isScale ? (
            <>
              <AnalyzedTextareaSection
                title="Current system"
                value={state.currentState}
                onChange={updateField("currentState")}
                endpoint={debounceEndpoint("scale")}
                analysis={currentStateAnalysis}
                setAnalysis={setCurrentStateAnalysis}
                tips={SCALE_TIPS}
                placeholder="Current resources, tools..."
                readOnly={readOnly}
              />
              {!readOnly && (
                <div className="flex w-full">
                  <button
                    type="button"
                    onClick={saveDiscovery}
                    disabled={saving}
                    className={`${continueButtonClass} ml-auto`}
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <FeaturesCollection
              proposal={proposal}
              submissionId={passcode}
              pageMode={pageMode}
              setPageMode={setPageMode}
              discoveryState={state}
              initialFeatures={mappedFeatures}
              readOnly={readOnly}
            />
          )}
      </div>
    </section>
  );
}
