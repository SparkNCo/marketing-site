import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import "../../lib/reducedMotion";
import type { ProposalIslandProps } from "../utils/interfaces";
import { useApp } from "../../lib/AppProvider";
import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../../lib/supabaseFunctionsUrl";
import {
  InvalidPasscode,
  LoadingProposal,
  MissingPasscode,
  ProposalInProgress,
} from "./MissingPasscode";
import ProposalPage from "./1-ProposalPage";

/** A client can read the proposal only after it is sent for review or signed. */
function isClientReady(stage?: string | null) {
  return stage === "for-review" || stage === "accepted";
}

/** Raw shape returned by the `features` table, embedded on the proposal by GET `proposals?passcode=`. */
export type RawDbFeature = {
  id: string;
  created_at: string;
  proposal_id: string;
  submission_id: string;
  feature_name: string;
  description: string;
  purpose: string;
  integration_text: string;
  tech_constraints: string;
};

export type Proposal = {
  proposal_id: string;
  passcode: string;
  stage?: string;
  lead_id?: string;
  lead?: any;
  features?: RawDbFeature[];
  summary_items: any[];
  scopes: any[];
  sections: any[];
  deliverables: any[];
  dependencies: any[];
  milestones: any[];
  cost_breakdown: any[];
  payment_milestones: any[];
  assumptions: any[];
  team: any[];
  stack_section: any[];
  initial_total_investment: {
    amount: number;
    note?: string;
  };
  why_this_stack: string;
  total_duration: string;
  signature_url: string;
  signed_at: string;
};

const slideVariants = {
  initial: { opacity: 0, x: 80 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] as const },
  },
  exit: {
    opacity: 0,
    x: -80,
    transition: { duration: 0.3, ease: [0.4, 0, 1, 1] as const },
  },
};

async function fetchProposal(passcode: string) {
  const res = await fetch(
    `${supabaseFunctionsUrl("proposals")}?passcode=${encodeURIComponent(passcode)}`,
    { headers: supabaseFunctionsAuthHeaders() },
  );

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json?.error || "Unable to load proposal");
  }

  const proposal = json.data as Proposal;
  // The proposals function does not always return lead.build_scale.
  if (proposal?.lead_id && proposal.lead?.build_scale == null) {
    const base = import.meta.env.PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
    const leadRes = await fetch(
      `${base}/rest/v1/leads?lead_id=eq.${encodeURIComponent(proposal.lead_id)}&select=build_scale`,
      {
        headers: {
          ...supabaseFunctionsAuthHeaders(),
          Accept: "application/json",
          "Accept-Profile": "marketing",
        },
      },
    );
    if (leadRes.ok) {
      const rows = (await leadRes.json()) as { build_scale?: string | null }[];
      const buildScale = rows?.[0]?.build_scale;
      if (buildScale) {
        proposal.lead = { ...(proposal.lead ?? {}), build_scale: buildScale };
      }
    }
  }

  return proposal;
}

const ProposalIsland: React.FC<ProposalIslandProps> = ({ passcode }) => {
  const { dbUser } = useApp();
  const isAdmin = dbUser?.role === "admin";

  const {
    data: proposal,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["proposal", passcode],
    queryFn: () => fetchProposal(passcode!),
    enabled: !!passcode,
  });

  if (!passcode) {
    return <MissingPasscode />;
  }

  if (isLoading) return <LoadingProposal />;

  if (isError) {
    const errMsg = error?.message;

    if (errMsg === "Proposal not found") {
      return (
        <InvalidPasscode />
      );
    }

    return (
      <div className="flex min-h-screen -mt-24 flex-col items-center justify-center gap-3 px-4 sm:-mt-[6.5rem]">
        <p className="text-center text-body text-red-500" role="alert">
          Something went wrong
        </p>
        {import.meta.env.DEV && (
          <p className="max-w-md text-center font-mono text-smalltext text-text/75">
            {errMsg}
          </p>
        )}
      </div>
    );
  }

  if (!proposal) {
    return <LoadingProposal />;
  }

  const viewer = {
    userName: dbUser?.email,
    role: dbUser?.role,
  };

  return (
    <AnimatePresence mode="wait">
      {isAdmin || isClientReady(proposal.stage) ? (
        <motion.div
          key="proposal"
          variants={slideVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="w-full"
        >
          <ProposalPage proposal={proposal} dbUser={viewer} />
        </motion.div>
      ) : (
        <motion.div
          key="in-progress"
          variants={slideVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="flex min-h-screen -mt-24 flex-col sm:-mt-[6.5rem]"
        >
          <div className="flex flex-1 items-center">
            <ProposalInProgress />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProposalIsland;
