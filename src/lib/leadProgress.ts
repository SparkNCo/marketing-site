import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "./supabaseFunctionsUrl";

const CREATED_KEY = "spark:lead-created";

const creates = new Map<string, Promise<void>>();

export type LeadProgressFields = {
  first_name?: string;
  email?: string;
  company?: string;
  description?: string;
  budget_min?: number;
  budget_max?: number;
  estimateTime_min?: number;
  estimateTime_max?: number;
  build_scale?: string;
  discovery_state?: string;
  /** Sent today; the lead function ignores these until the columns exist. */
  role?: string;
  stage?: string;
  /** Edited starter features. Present on the project-targets save for a build lead. */
  features?: LeadFeature[];
};

export type LeadFeature = {
  id?: string;
  title: string;
  description: string;
};

export type LeadSaveResult = {
  /** Present when the update response includes a features array, including an empty one. */
  features?: LeadFeature[];
};

function wasCreated(leadId: string) {
  try {
    return sessionStorage.getItem(CREATED_KEY) === leadId;
  } catch {
    return false;
  }
}

function markCreated(leadId: string) {
  try {
    sessionStorage.setItem(CREATED_KEY, leadId);
  } catch {
    // Private browsing can reject storage. The in-memory map still covers this page.
  }
}

function isDuplicate(status: number, body: string) {
  return status === 409 || /duplicate key|23505/i.test(body);
}

async function postLead(leadId: string, email: string) {
  const res = await fetch(supabaseFunctionsUrl("lead"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...supabaseFunctionsAuthHeaders(),
    },
    body: JSON.stringify({ lead_id: leadId, email }),
  });

  if (res.ok) {
    markCreated(leadId);
    return;
  }

  const body = await res.text().catch(() => "");
  if (isDuplicate(res.status, body)) {
    markCreated(leadId);
    return;
  }

  throw new Error(body || "Failed to create lead");
}

/** Creates the lead row once per id. Later calls wait for the same request. */
export function startLead(leadId: string, email: string): Promise<void> {
  if (wasCreated(leadId)) return Promise.resolve();

  const existing = creates.get(leadId);
  if (existing) return existing;

  const task = postLead(leadId, email);
  creates.set(leadId, task);
  task.catch(() => {
    if (creates.get(leadId) === task) creates.delete(leadId);
  });
  return task;
}

function readFeatures(value: unknown): LeadFeature[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as {
      id?: string;
      title?: string;
      feature_name?: string;
      description?: string | null;
    };
    const title = (row.title || row.feature_name || "").trim();
    if (!title) return [];
    return [{ id: row.id, title, description: (row.description ?? "").trim() }];
  });
}

/**
 * Creates the lead if needed, then updates it.
 * Resolves with any features the update response returns.
 */
export async function saveLeadProgress(
  leadId: string,
  email: string,
  fields: LeadProgressFields,
): Promise<LeadSaveResult> {
  await startLead(leadId, email);

  const res = await fetch(supabaseFunctionsUrl("lead"), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...supabaseFunctionsAuthHeaders(),
    },
    body: JSON.stringify({ lead_id: leadId, email, ...fields }),
  });

  const body = await res.text();
  if (!res.ok) {
    throw new Error(body || "Failed to update lead");
  }

  if (!body) return {};
  const data = JSON.parse(body) as { features?: unknown };
  if (!Array.isArray(data.features)) return {};
  return { features: readFeatures(data.features) };
}
