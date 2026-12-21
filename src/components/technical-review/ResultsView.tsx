import { useState } from "react";
import { api } from "./api";
import { phAttrs, phSlug } from "../../lib/posthog";
import type { Finding, IdeaResults, OfferInfo, Results, TechnicalResults } from "./types";

const STAGE_COPY: Record<TechnicalResults["stage"], string> = {
  building: "Readiness for launch",
  mvp: "Readiness for your early users",
  scaling: "Readiness for growth",
};

const STATUS: Record<string, { label: string; className: string }> = {
  good: { label: "Good", className: "text-emerald-400 border-emerald-400/40" },
  gap: { label: "Gap", className: "text-neutralOne border-accentOne/50" },
  blind_spot: { label: "Blind spot", className: "text-yellow-300 border-yellow-300/40" },
};

const buttonClass =
  "px-5 py-3 border-2 border-text text-smalltext font-semibold text-text hover:border-accentOne hover:text-neutralOne transition-colors disabled:opacity-50";
const primaryButtonClass =
  "px-5 py-3 bg-accentThree text-smalltext font-bold text-neutralOne hover:opacity-90 transition-opacity disabled:opacity-50";

function Section({ title, children }: Readonly<{ title: string; children: React.ReactNode }>) {
  return (
    <section className="space-y-4 border-t border-text/10 pt-10">
      <h2 className="text-heading2 font-bold text-text">{title}</h2>
      {children}
    </section>
  );
}

// "We'll send your report to [email]. Is that right?" — the report is only
// sent after this.
function ConfirmEmail({ reviewId, initialEmail }: Readonly<{ reviewId: string; initialEmail: string }>) {
  const [email, setEmail] = useState(initialEmail);
  const [editing, setEditing] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setState("sending");
    setError(null);
    try {
      await api.confirmEmail(reviewId, email.trim());
      setState("sent");
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't send the email.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <p className="border-l-2 border-accentOne pl-4 text-body text-text">
        Your report is on its way to <strong>{email.trim()}</strong>.
      </p>
    );
  }

  return (
    <div className="space-y-3 border-2 border-accentOne/60 p-5">
      {editing ? (
        <input
          type="email"
          className="w-full bg-white px-4 py-3 text-smalltext text-text focus:outline-none focus:ring-2 focus:ring-accentOne"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label="Email for your report"
          {...phAttrs("assessment-results-email", "Email for your report", "results")}
        />
      ) : (
        <p className="text-body text-text">
          We'll send your report to <strong>{email}</strong>. Is that right?
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={primaryButtonClass}
          onClick={confirm}
          disabled={state === "sending" || !email.trim()}
          {...phAttrs("assessment-results-confirm-email", editing ? "Send to this email" : "Confirm", "results")}
        >
          {state === "sending" ? "Sending…" : editing ? "Send to this email" : "Confirm"}
        </button>
        {!editing && (
          <button
            type="button"
            className={buttonClass}
            onClick={() => setEditing(true)}
            {...phAttrs("assessment-results-edit-email", "Edit email", "results")}
          >
            Edit email
          </button>
        )}
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}

function FindingCard({ finding }: Readonly<{ finding: Finding }>) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(finding.fixPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  return (
    <article className="space-y-3 border border-text/15 p-5">
      <h3 className="text-body font-bold text-text">{finding.title}</h3>
      <p className="text-smalltext text-text/75">
        {finding.explanation} {finding.whyItMatters}
      </p>
      <div className="space-y-2">
        <p className="text-sm text-text/75">Fix prompt — paste into Cursor, Lovable or Claude:</p>
        <pre className="whitespace-pre-wrap bg-text/5 p-3 text-sm text-text/75">{finding.fixPrompt}</pre>
        <button
          type="button"
          className="text-sm font-semibold text-neutralOne hover:underline"
          onClick={copy}
          {...phAttrs(`assessment-results-copy-prompt-${phSlug(finding.id)}`, "Copy prompt", "results")}
        >
          {copied ? "Copied" : "Copy prompt"}
        </button>
      </div>
      <p className="text-sm text-text/75">{finding.engineerNote}</p>
    </article>
  );
}

function Invite({ results, reviewId }: Readonly<{ results: Results; reviewId: string }>) {
  async function book(offer: OfferInfo) {
    // Open first so pop-up blockers allow it; recording the choice can follow.
    window.open(results.bookingUrl, "_blank", "noopener");
    api.book(reviewId, offer.id).catch(() => undefined);
  }
  const { primary, secondary } = results.offers;
  return (
    <section className="space-y-5 bg-text/5 p-6 md:p-8">
      <p className="text-body text-text md:text-heading2">{results.invite}</p>
      <div className="space-y-2">
        <h3 className="text-body font-bold text-neutralOne">{primary.title}</h3>
        <p className="text-smalltext text-text/75">{primary.description}</p>
        <button
          type="button"
          className={primaryButtonClass}
          onClick={() => book(primary)}
          {...phAttrs(`assessment-results-book-${phSlug(primary.id)}`, "Book a time", "results")}
        >
          Book a time
        </button>
      </div>
      {secondary.length > 0 && (
        <div className="space-y-2 border-t border-text/10 pt-4">
          {secondary.map((offer) => (
            <div key={offer.id} className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-smalltext text-text/75">
                <span className="font-semibold text-text">{offer.title}</span> — {offer.description}
              </p>
              <button
                type="button"
                className={buttonClass}
                onClick={() => book(offer)}
                {...phAttrs(`assessment-results-book-${phSlug(offer.id)}`, "Book", "results")}
              >
                Book
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function TechnicalView({ results }: Readonly<{ results: TechnicalResults }>) {
  const { result } = results;
  const diy = results.findings.filter((f) => f.diy);
  const engineer = results.findings.filter((f) => !f.diy);
  const aiModules = results.modules.filter((m) => m.source === "ai");

  return (
    <>
      <header className="space-y-2">
        <p className="text-smalltext uppercase tracking-[0.2em] text-text/75">{STAGE_COPY[results.stage]}</p>
        <p className="text-[64px] font-bold leading-none text-neutralOne md:text-[88px]">
          {result.overall}
          <span className="text-heading2 text-accentTwo">/100</span>
        </p>
        <p className="text-smalltext text-text/75">Measured against what matters at your stage, not against bigger products.</p>
      </header>

      {result.flags.length > 0 && (
        <section className="space-y-3 border-2 border-red-400/60 p-5">
          <h2 className="text-heading2 font-bold text-red-300">Critical issues</h2>
          <ul className="list-disc space-y-1 pl-5 text-body text-text">
            {result.flags.map((f) => (
              <li key={f.id}>{f.title}</li>
            ))}
          </ul>
        </section>
      )}

      <Section title="By area">
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {result.areas.map((a) => (
            <li key={a.area} className="flex items-center justify-between gap-3 border border-text/15 px-4 py-3">
              <span className="text-smalltext text-text">{a.label}</span>
              <span className="flex items-center gap-3">
                <span className="text-smalltext font-semibold text-text">{a.score}</span>
                <span className={`border px-2 py-0.5 text-xs font-semibold uppercase ${STATUS[a.status]?.className ?? ""}`}>
                  {STATUS[a.status]?.label ?? a.status}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {diy.length > 0 && (
        <Section title="You can fix these yourself">
          {diy.map((f) => (
            <FindingCard key={f.id} finding={f} />
          ))}
        </Section>
      )}
      {engineer.length > 0 && (
        <Section title="Where teams usually bring in an engineer">
          {engineer.map((f) => (
            <FindingCard key={f.id} finding={f} />
          ))}
        </Section>
      )}

      <Section title={`Coming up: ${results.nextStage.title}`}>
        <ul className="list-disc space-y-1 pl-5 text-smalltext text-text/75">
          {results.nextStage.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </Section>

      {results.overflow.length > 0 && (
        <Section title="Also worth checking">
          <ul className="list-disc space-y-1 pl-5 text-smalltext text-text/75">
            {results.overflow.map((o) => (
              <li key={o.id}>{o.text}</li>
            ))}
          </ul>
        </Section>
      )}

      {aiModules.length > 0 && (
        <Section title="Why we asked some extra questions">
          {aiModules.map((m) => (
            <p key={m.id} className="text-smalltext text-text/75">
              <strong className="text-text">{m.label}:</strong> {m.reason}
            </p>
          ))}
        </Section>
      )}

      {result.complianceAsked && (
        <p className="text-sm text-accentTwo">
          The compliance questions are a checklist, not legal advice. Check with a lawyer what applies to you.
        </p>
      )}
    </>
  );
}

const TONE: Record<string, { dot: string; label: string }> = {
  good: { dot: "bg-emerald-400", label: "Looks good" },
  warn: { dot: "bg-accentOne", label: "Worth a look" },
  neutral: { dot: "bg-text/30", label: "" },
};

// "What you told us" as a product card.
function ProductCard({ profile }: Readonly<{ profile: IdeaResults["profile"] }>) {
  return (
    <section className="space-y-4">
      <h2 className="text-heading2 font-bold text-text">What you told us</h2>
      <div className="border border-text/15">
        <div className="space-y-4 border-l-4 border-accentOne bg-text/5 p-6 md:p-8">
          {profile.product && (
            <blockquote className="text-body font-title font-semibold leading-snug text-text md:text-heading2">
              &ldquo;{profile.product}&rdquo;
            </blockquote>
          )}
          {profile.audience && <p className="text-smalltext text-text/75">For {profile.audience}</p>}
          {profile.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Scope">
              {profile.tags.map((t) => (
                <li key={t} className="border border-accentOne/50 px-3 py-1 text-sm font-semibold text-neutralOne">
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>

        <dl className="divide-y divide-text/10">
          {profile.rows.map((r) => (
            <div key={r.id} className="grid grid-cols-1 gap-1 px-6 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-6 md:px-8">
              <dt className="flex items-center gap-3 text-sm text-text/75">
                <span
                  className={`size-2.5 shrink-0 rounded-full ${TONE[r.tone]?.dot ?? ""}`}
                  title={TONE[r.tone]?.label || undefined}
                  aria-hidden="true"
                />
                {r.label}
                {TONE[r.tone]?.label && <span className="sr-only">({TONE[r.tone]?.label})</span>}
              </dt>
              <dd
                className={`whitespace-pre-line text-smalltext sm:pl-0 pl-5 ${r.tone === "warn" ? "font-semibold text-neutralOne" : "text-text"}`}
              >
                {r.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-accentTwo">
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-emerald-400" aria-hidden="true" /> Looks good
        </span>
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-accentOne" aria-hidden="true" /> Worth a look — see the gaps below
        </span>
      </p>
    </section>
  );
}

function IdeaView({ results }: Readonly<{ results: IdeaResults }>) {
  return (
    <>
      <ProductCard profile={results.profile} />
      <Section title="3 gaps to look at">
        {results.gaps.map((g) => (
          <article key={g.title} className="space-y-2 border border-text/15 p-5">
            <h3 className="text-body font-bold text-text">{g.title}</h3>
            <p className="text-smalltext text-text/75">{g.explanation}</p>
            <p className="text-smalltext text-text">
              <span className="font-semibold text-neutralOne">Next step:</span> {g.nextStep}
            </p>
          </article>
        ))}
      </Section>
    </>
  );
}

// Right under the title: book a time to go over the report. The personalized
// offer (Invite) stays at the end. Same wording as the report email
// (portal/supabase/functions/technical-review/report.ts, TOP_CTA_*).
function BookConsultTop({ results, reviewId }: Readonly<{ results: Results; reviewId: string }>) {
  const text =
    results.stage === "idea"
      ? "If you'd like to review your results together, book some time here."
      : "If you'd like to review your results together or try our free code scan, book some time here.";
  function book() {
    // Open first so pop-up blockers allow it; recording the choice can follow.
    window.open(results.bookingUrl, "_blank", "noopener");
    api.book(reviewId, "free_consult").catch(() => undefined);
  }
  return (
    <section className="flex flex-col gap-4 border border-accentOne/40 bg-accentOne/5 p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-body text-text">{text}</p>
      <button
        type="button"
        className={`${primaryButtonClass} shrink-0`}
        onClick={book}
        {...phAttrs("assessment-results-free-consult", "Book a free consult", "results")}
      >
        Book a free consult
      </button>
    </section>
  );
}

// A file for their repository so AI coding agents know the context, the
// rules that matter and the gaps found. Copy or download.
function AgentsMd({ content }: Readonly<{ content: string }>) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([content], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "AGENTS.md";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <Section title="Your AGENTS.md">
      <p className="text-smalltext text-text/75">
        Save this as <code className="bg-text/10 px-1.5 py-0.5">AGENTS.md</code> in the root of your repository. Cursor, Claude
        Code, Codex, Copilot and other AI coding agents read it, so they follow these rules and know about the gaps above.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={primaryButtonClass}
          onClick={copy}
          {...phAttrs("assessment-results-copy-agents-md", "Copy AGENTS.md", "results")}
        >
          {copied ? "Copied" : "Copy AGENTS.md"}
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={download}
          {...phAttrs("assessment-results-download-agents-md", "Download AGENTS.md", "results")}
        >
          Download
        </button>
      </div>
      <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap bg-text/5 p-4 text-sm text-text/75">{content}</pre>
    </Section>
  );
}

export function ResultsView({
  results,
  reviewId,
  email,
}: Readonly<{ results: Results; reviewId: string; email: string }>) {
  return (
    <div className="space-y-10">
      <h1 className="text-heading1 font-bold text-text md:text-[56px]">Your report</h1>
      <BookConsultTop results={results} reviewId={reviewId} />
      <ConfirmEmail reviewId={reviewId} initialEmail={email} />
      {results.stage === "idea" ? <IdeaView results={results} /> : <TechnicalView results={results} />}
      {results.agentsMd && <AgentsMd content={results.agentsMd} />}
      <Invite results={results} reviewId={reviewId} />
    </div>
  );
}
