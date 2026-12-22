import { useState } from "react";
import { SignInDialog } from "./SignInDialog";
import { phAttrs } from "../../lib/posthog";
import type { Score } from "./types";

// Top of /assessment: the running score (right) and, once signed in, which
// account the answers are saving to. "Sign in to save progress" lives on
// the checklist footer (a temporary passcode by email, then their own
// password; the account is a "lead" user with no portal access).

type Props = {
  // Technical stages only; null before the first section is finished.
  score: Score | null;
  showScore: boolean;
  sectionsDone: number;
  sectionsTotal: number;
  signedInEmail: string | null;
  onSignOut: () => void;
};

export function SignInToSave({ defaultEmail }: Readonly<{ defaultEmail: string }>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="border-2 border-text px-4 py-2 mt-8 md:mt-0 text-sm font-semibold text-text transition-colors hover:border-accentOne"
        onClick={() => setOpen(true)}
        {...phAttrs("assessment-sign-in", "Sign in to save progress", "checklist")}
      >
        Sign in to save progress
      </button>
      <SignInDialog open={open} onOpenChange={setOpen} defaultEmail={defaultEmail} />
    </>
  );
}

export function AssessmentBar({ score, showScore, sectionsDone, sectionsTotal, signedInEmail, onSignOut }: Readonly<Props>) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-text/10 pb-5">
      {signedInEmail ? (
        <div className="text-sm text-text/75">
          <span>
            Saving to <strong className="text-text">{signedInEmail}</strong> ·{" "}
            <button
              type="button"
              className="underline hover:text-neutralOne"
              onClick={onSignOut}
              {...phAttrs("assessment-sign-out", "Sign out", "checklist")}
            >
              Sign out
            </button>
          </span>
        </div>
      ) : null}
      <div className="ml-auto flex items-center gap-4">
        {sectionsTotal > 0 && (
          <div className="text-right" aria-live="polite">
            {showScore ? (
              <p className="text-heading2 font-bold leading-none text-accentTwo">
                {score ? score.overall : "–"}
                <span className="text-sm text-accentTwo">/100</span>
              </p>
            ) : null}
            <p className="text-xs uppercase tracking-[0.15em] text-text/75">
              {showScore ? "Score · " : ""}
              {sectionsDone} of {sectionsTotal} topics
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
