import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { backButtonClass, continueButtonClass } from "../landing/components/NextFormButton";
import { Plus, Loader2 } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { LoadingProposal } from "../proposals/MissingPasscode";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import type { Proposal } from "../proposals/Proposal";
import { SortableFeatureCard, type Feature } from "./SortableFeatureCard";
import type { DiscoveryFormState } from "../discorveryForm/DiscoveryFormProps";
import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../../lib/supabaseFunctionsUrl";

export const inputBaseClass =
  "mt-3 h-16 lg:h-10 text-body lg:text-body placeholder:text-3xl lg:placeholder:text-sm placeholder:text-body bg-secondary text-body focus:ring-2 focus:ring-primary selection:bg-primary selection:text-body";

type SavedFeature = {
  id: string;
  feature_name?: string | null;
  description?: string | null;
  purpose?: string | null;
  integration_text?: string | null;
  tech_constraints?: string | null;
};

type SuggestedFeature = {
  title?: string;
  description?: string;
};

function mapSavedFeature(raw: SavedFeature, index: number): Feature {
  return {
    id: raw.id,
    title: raw.feature_name ?? "",
    feature_name: raw.feature_name ?? undefined,
    purpose: raw.purpose ?? "",
    description: raw.description ?? "",
    integrations: raw.integration_text ?? "",
    tech_constraints: raw.tech_constraints ?? "",
    sort_order: index,
  };
}

export function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replaceAll(/[xy]/g, function (c) {
    const r = Math.trunc(Math.random() * 16);
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

type FeaturesCollectionProps = Readonly<{
  proposal: Proposal | null;
  submissionId: string;
  pageMode: string;
  setPageMode: Dispatch<SetStateAction<string>>;
  discoveryState: DiscoveryFormState;
  initialFeatures?: Feature[];
  readOnly?: boolean;
}>;

export function FeaturesCollection({
  proposal,
  submissionId,
  setPageMode,
  discoveryState,
  initialFeatures,
  readOnly = false,
}: FeaturesCollectionProps) {
  const [features, setFeatures] = useState<Feature[]>(initialFeatures ?? []);
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set((initialFeatures ?? []).map((feature) => feature.id)),
  );
  const [suggesting, setSuggesting] = useState(false);
  const discoveryRef = useRef(discoveryState);
  discoveryRef.current = discoveryState;
  const suggestionRequested = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  /* --------------------------------
   * Load features
   * -------------------------------- */
  const featuresQuery = useQuery({
    queryKey: ["features", submissionId],
    enabled: !!submissionId,
    queryFn: async () => {
      const response = await fetch(
        //`http://127.0.0.1:54321/functions/v1/features/?submission_id=${submissionId}`,
        `${supabaseFunctionsUrl("features")}?submission_id=${encodeURIComponent(submissionId)}`,
        { headers: supabaseFunctionsAuthHeaders() },
      );

      if (!response.ok) {
        throw new Error("Failed to load features");
      }

      return response.json() as Promise<SavedFeature[]>;
    },
  });

  useEffect(() => {
    if (!featuresQuery.isSuccess) return;
    const rows = Array.isArray(featuresQuery.data) ? featuresQuery.data : [];
    if (rows.length > 0) {
      const mapped = rows.map(mapSavedFeature);
      setFeatures(mapped);
      setSavedIds(new Set(mapped.map((feature) => feature.id)));
      return;
    }
    if (readOnly || (initialFeatures?.length ?? 0) > 0 || suggestionRequested.current) return;

    const draft = discoveryRef.current;
    let cancelled = false;
    let finished = false;
    suggestionRequested.current = true;
    setSuggesting(true);
    fetch(supabaseFunctionsUrl("feature-suggestions"), {
      method: "POST",
      headers: { "Content-Type": "application/json", ...supabaseFunctionsAuthHeaders() },
      body: JSON.stringify({
        description: draft?.description ?? "",
        estimateTime_min: Number(draft?.estimateTime_min ?? 0),
        estimateTime_max: Number(draft?.estimateTime_max ?? 0),
        budget_min: Number(draft?.budget_min ?? 0),
        budget_max: Number(draft?.budget_max ?? 0),
      }),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to draft features");
        return response.json() as Promise<{ features?: SuggestedFeature[] }>;
      })
      .then((json) => {
        if (cancelled) return;
        const drafted = (json.features ?? []).slice(0, 3).map((item, index) => ({
          id: generateUUID(),
          title: item.title ?? "",
          description: item.description ?? "",
          purpose: "",
          integrations: "",
          tech_constraints: "",
          sort_order: index,
        }));
        setFeatures(drafted);
        setSavedIds(new Set());
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) toast.error("Could not draft starting features");
      })
      .finally(() => {
        finished = true;
        if (!cancelled) setSuggesting(false);
      });

    return () => {
      cancelled = true;
      if (!finished) suggestionRequested.current = false;
    };
  }, [featuresQuery.isSuccess, featuresQuery.data, initialFeatures, readOnly]);

  /* --------------------------------
   * Save features
   * -------------------------------- */
  const saveFeaturesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(
        supabaseFunctionsUrl("features"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...supabaseFunctionsAuthHeaders() },
          body: JSON.stringify({
            submission_id: submissionId,
            features,
            proposal_id: proposal?.proposal_id,
            discovery_state: discoveryState?.currentState,
            estimateTime_min: Number(discoveryState?.estimateTime_min),
            estimateTime_max: Number(discoveryState?.estimateTime_max),
            budget_min: String(discoveryState?.budget_min),
            budget_max: String(discoveryState?.budget_max),
            description: discoveryState?.description,
            lead_id: proposal?.lead_id,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to save features");
      }
      return response.json();
    },
    onSuccess: () => {
      toast.success("Features saved");
      setPageMode("waiting");
    },
    onError: (error) => {
      console.error("[v0] Error saving features:", error);
    },
  });

  const handleSaveFeatures = () => {
    console.log(features.length);
    if (features.length === 0) {
      toast.error("You must add at least one feature");
      return;
    }

    saveFeaturesMutation.mutate();
  };

  /* --------------------------------
   * Delete feature
   * -------------------------------- */
  const deleteFeatureMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(
        `${supabaseFunctionsUrl("features")}?id=${encodeURIComponent(id)}`,
        { method: "DELETE", headers: supabaseFunctionsAuthHeaders() },
      );

      if (!response.ok) {
        throw new Error("Failed to delete feature");
      }

      return id;
    },
    onError: (error) => {
      console.error("[v0] Error deleting feature:", error);
      toast.error("Failed to delete feature");
    },
  });

  /* --------------------------------
   * Feature helpers
   * -------------------------------- */
  const addFeature = () => {
    const newFeature: Feature = {
      id: generateUUID(),
      title: "",
      purpose: "",
      description: "",
      integrations: "",
      tech_constraints: "",
      sort_order: features.length,
    };
    setFeatures([...features, newFeature]);
  };

  const updateFeature = (id: string, field: keyof Feature, value: string) => {
    setFeatures(
      features.map((f) => (f.id === id ? { ...f, [field]: value } : f)),
    );
  };

  const deleteFeature = (id: string) => {
    const filtered = features.filter((f) => f.id !== id);
    const reordered = filtered.map((f, idx) => ({ ...f, sort_order: idx }));
    setFeatures(reordered);

    if (savedIds.has(id)) deleteFeatureMutation.mutate(id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setFeatures((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        const reordered = arrayMove(items, oldIndex, newIndex);
        return reordered.map((f, idx) => ({ ...f, sort_order: idx }));
      });
    }
  };

  const isLoading = featuresQuery.isLoading;
  const isSaving = saveFeaturesMutation.isPending;
  if (isLoading) {
    return <LoadingProposal />;
  }

  return (
    <div className="w-full space-y-6 font-body">
      <h3 className="text-body font-semibold text-foreground">
        Share some of your product ideas and requirements here:
      </h3>
      {suggesting && (
        <p className="text-smalltext text-foreground/70">Drafting three starting features…</p>
      )}

      {/* Feature List */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={features.map((f) => f.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-4 sm:space-y-5 w-full">
            {features.map((feature) => (
              <SortableFeatureCard
                key={feature.id}
                feature={feature}
                onUpdate={updateFeature}
                onDelete={deleteFeature}
                readOnly={readOnly}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Actions */}
      {!readOnly && (
        <div className="flex w-full items-center gap-4">
          <button type="button" onClick={() => addFeature()} className={backButtonClass}>
            <Plus className="mr-2 inline size-4" />
            Add feature
          </button>
          <button
            type="button"
            onClick={handleSaveFeatures}
            disabled={isSaving}
            title="Complete at least one feature before saving"
            className={`${continueButtonClass} ml-auto`}
          >
            {isSaving ? (
              <span className="flex items-center justify-center">
                <Loader2 className="mr-2 size-4 animate-spin" />
                Saving...
              </span>
            ) : (
              "Save features"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
