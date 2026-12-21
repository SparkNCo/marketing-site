import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../../pages/api/submissions/server";
import { trackMetaPixel } from "../../lib/metaPixel";
import { api, type AssessmentStage } from "./api";
import { AssessmentBar, SignInToSave } from "./AssessmentBar";
import { ChecklistHome, SectionView, sectionProgress, type ChecklistSection } from "./Checklist";
import { isAnswered, isShown, missingRequired, pageError } from "./conditions";
import { QuestionField } from "./QuestionField";
import { ResultsView } from "./ResultsView";
import { INTRO_PAGE } from "./intro";
import { clearAssessment, emptyAssessment, loadAssessment, saveAssessment, type SavedAssessment } from "./storage";
import { Spinner } from "../ui/spinner";
import { phAttrs, useStepViewed } from "../../lib/posthog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import type { AnswerValue, Answers, IdeaEnrichment, Plan, Question, Questionnaire, Results, ResumedReview } from "./types";

// /assessment (SPA-586):
//   1. First visit: stage, then the concerns they picked, then company and
//      role, then name and email. Nothing is saved until the last step.
//      Concerns go out on /start as `concerns`. Editing details later shows
//      the full form again.
//   2. Checklist: Product scope, Governance (not in Idea) and Data privacy,
//      then the plan's areas (or the Idea question groups), in any order.
//      Finishing a context module recalculates the plan, which can add
//      modules or questions. The score (top right) updates when a module is
//      finished; only Yes / No / Unsure checks count.
//   3. All modules done → results, with an AGENTS.md for their repository.
// Progress is kept in localStorage; signing in also lets them continue on
// another device. The backend decides the checklist questions and scores;
// the first page is hardcoded (./intro), so nothing is fetched before the
// email (SPA-785).

type View = { kind: "intake" } | { kind: "home" } | { kind: "section"; key: string } | { kind: "results" };

// Same default as the backend; the results carry the live link.
const BOOKING_URL = "https://cal.com/kabir-malkani-glnivq/consult";

const buttonClass =
  "px-6 py-3 border-2 border-text text-smalltext font-semibold text-text hover:border-accentOne hover:text-neutralOne transition-colors disabled:opacity-40";
const nextButtonClass =
  "px-6 py-3 bg-accentThree text-smalltext font-bold text-neutralOne hover:opacity-90 transition-opacity disabled:opacity-50";
const linkClass = "text-sm text-text/75 underline";

const str = (v: AnswerValue | undefined) => (typeof v === "string" ? v.trim() : "");
const TECH_STAGES = new Set(["building", "mvp", "scaling"]);

function assessmentStage(v: AnswerValue | undefined): AssessmentStage {
  const stage = str(v);
  if (stage === "idea" || stage === "building" || stage === "mvp" || stage === "scaling") return stage;
  throw new Error("Choose where you are with the product.");
}

function concernsOf(v: AnswerValue | undefined, stage: string): string[] {
  const allowed = new Set(concernsForStage(stage).map((option) => option.value));
  if (!Array.isArray(v)) return [];
  return v.filter((item) => allowed.has(item));
}

// Short line under each scored topic. The plan sends `copy` once the
// technical-review function includes it; until then these fill the gap.
// Product scope, Governance and Data privacy already come from the questionnaire.
const AREA_COPY: Record<string, string> = {
  ownership: "Who controls the code and the accounts, and whether someone else could take over.",
  security: "Who can get in, and whether one user's data stays separate from another's.",
  data: "Whether the way you store data will still work as the product grows.",
  launch: "The basics to have in place before people start relying on it.",
  reliability: "Backups, monitoring, and what happens when something breaks.",
  abuse: "Protection against overload, abuse and surprise bills.",
  privacy: "Permissions, policies and what happens to a user's data.",
  quality: "How changes get reviewed and tested before they go live.",
  visibility: "Whether you can see what went wrong, and how people use the product.",
  architecture: "What happens when two actions hit the same data at once.",
  performance: "Whether the product stays fast as more people use it.",
  cost: "Alerts when hosting or AI usage costs more than you expect.",
  compliance: "Certifications, data agreements and the rules that show up as you grow.",
  vendors: "The outside services you depend on, and how far back you can look.",
  engineering: "How releases are made, checked and rolled back.",
  ai: "How AI features are limited, checked and kept from leaking customer data.",
};

function checklistSections(qs: Questionnaire | null, stage: string | null, plan: Plan | null): ChecklistSection[] {
  if (!qs || !stage) return [];
  const c = qs.checklist;
  const isIdea = stage === "idea";
  const merged = plan?.sections.find((s) => s.area === c.dataPrivacy.mergesArea);
  const productScope: ChecklistSection = {
    key: c.productScope.key,
    title: c.productScope.title,
    copy: c.productScope.copy,
    note: c.productScope.privacyNote,
    questions: isIdea ? c.productScope.questions.idea : c.productScope.questions.technical,
    context: true,
  };
  const governance: ChecklistSection = { ...c.governance, context: true };
  const dataPrivacy: ChecklistSection = {
    key: c.dataPrivacy.key,
    title: c.dataPrivacy.title,
    copy: c.dataPrivacy.copy,
    questions: [...c.dataPrivacy.questions, ...(merged?.questions ?? [])],
    context: true,
  };
  if (isIdea) {
    return [productScope, dataPrivacy, ...qs.idea.map((p, i) => ({ key: `idea-${i}`, title: p.title, copy: p.copy, questions: p.questions }))];
  }
  const areas = (plan?.sections ?? [])
    .filter((s) => s !== merged)
    .map((s) => ({ key: s.area, title: s.label, copy: s.copy || AREA_COPY[s.area], questions: s.questions }));
  return [productScope, governance, dataPrivacy, ...areas];
}

// The plan depends on the answers of the finished context modules, the
// free text included (the AI reads it), not on the checks merged into Data
// privacy.
function planKeyOf(qs: Questionnaire | null, sections: ChecklistSection[], answers: Answers): string {
  if (!qs) return "";
  const c = qs.checklist;
  const contextIds = new Set(
    [...c.productScope.questions.technical, ...c.productScope.questions.idea, ...c.governance.questions, ...c.dataPrivacy.questions].map(
      (q) => q.id,
    ),
  );
  return sections
    .filter((s) => s.context && sectionProgress(s, answers).done)
    .map((s) => {
      const inputs = s.questions.filter((q) => contextIds.has(q.id));
      return `${s.key}=${JSON.stringify(inputs.map((q) => [q.id, answers[q.id] ?? null]))}`;
    })
    .join("|");
}

// A run from the server. The first page is done once the run has a stage;
// its other answers live on the lead, not the run, so they come from `intro`.
function fromServer(review: ResumedReview, intro: Answers): SavedAssessment {
  const answers: Answers = { ...intro, ...review.answers };
  return {
    ...emptyAssessment(),
    reviewId: review.reviewId,
    answers,
    plan: review.plan,
    intakeDone: !!str(answers.stage),
    leadTracked: true, // tracked when they first finished the first page
    updatedAt: review.updatedAt,
  };
}

// The same run on the server, with nothing unsaved here: the server is as
// new or newer, so its answers win. This browser keeps what only it has
// (intro answers, the open module). A different stage
// over there means different questions, so then the server's run replaces it.
function mergeSameRun(local: SavedAssessment, review: ResumedReview, intro: Answers): SavedAssessment {
  if (str(review.answers.stage) && review.answers.stage !== local.answers.stage) {
    return { ...fromServer(review, intro), leadTracked: local.leadTracked };
  }
  return {
    ...local,
    answers: { ...local.answers, ...review.answers },
    plan: review.plan ?? local.plan,
    intakeDone: local.intakeDone || !!str(review.answers.stage),
    scoredKey: "", // score again with the merged answers
    dirty: false,
    updatedAt: review.updatedAt,
  };
}

export function AssessmentFlow() {
  const [qs, setQs] = useState<Questionnaire | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [state, setState] = useState<SavedAssessment>(emptyAssessment);
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<View>({ kind: "intake" });
  const [enrichment, setEnrichment] = useState<IdeaEnrichment | null>(null);
  const [results, setResults] = useState<Results | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showMissing, setShowMissing] = useState(false);
  const [session, setSession] = useState<{ token: string; email: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  // Edit your details keeps the full form for that visit, even if changing
  // the stage clears intakeDone. A first visit uses the three-step flow.
  const [editingDetails, setEditingDetails] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [planRetry, setPlanRetry] = useState(0);
  // Modules the last recalculation added ("New") or added questions to
  // ("+2 new questions"), marked in the table of contents until opened.
  const [newKeys, setNewKeys] = useState<Map<string, string>>(new Map());
  const topRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const update = (patch: Partial<SavedAssessment>) =>
    setState((s) => ({ ...s, ...patch, updatedAt: new Date().toISOString() }));

  // ── Load: this browser's progress, the session ──────────────────────────
  useEffect(() => {
    const saved = loadAssessment();
    if (saved) {
      setState(saved);
      if (!saved.intakeDone) setView({ kind: "intake" });
      else setView(saved.openSection ? { kind: "section", key: saved.openSection } : { kind: "home" });
    }
    setHydrated(true);

    const apply = (s: { access_token: string; user: { email?: string } } | null) =>
      setSession(s ? { token: s.access_token, email: s.user.email ?? "" } : null);
    supabase.auth.getSession().then(({ data }) => apply(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => apply(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (hydrated) saveAssessment(state);
  }, [state, hydrated]);

  // The checklist questionnaire, only once the first page is done: the first
  // page itself is static.
  const questionsRequested = useRef(false);
  useEffect(() => {
    if (!state.intakeDone || questionsRequested.current) return;
    questionsRequested.current = true;
    api.questions().then(
      (q) =>
        // An older backend has no checklist modules yet (deploy order).
        q.checklist ? setQs(q) : setLoadError("The assessment is being updated. Please try again in a few minutes."),
      () => setLoadError("We couldn't load the assessment. Please refresh the page."),
    );
  }, [state.intakeDone]);

  // Signed in: continue their newest run, unless this browser's is newer.
  // Checked on load and whenever they come back to the tab (they may have
  // continued in another browser meanwhile).
  const resumedFor = useRef<string | null>(null);
  const [resumeTick, setResumeTick] = useState(0);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      resumedFor.current = null;
      setResumeTick((t) => t + 1);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);
  useEffect(() => {
    if (!session || !hydrated || resumedFor.current === session.email) return;
    resumedFor.current = session.email;
    api.resume(session.token).then(
      ({ review, intro }) => {
        const local = stateRef.current;
        if (!review) return;
        const introAnswers = { intro_email: session.email, ...intro };
        // Same run as this browser (e.g. continued in another browser).
        if (local.reviewId === review.reviewId) {
          // Unsaved changes here: keep them; the autosave sends them.
          if (local.dirty) return;
          const merged = mergeSameRun(local, review, introAnswers);
          setState(merged);
          if (merged.intakeDone && !local.intakeDone) setView({ kind: "home" });
          if (!merged.intakeDone) setView({ kind: "intake" });
          return;
        }
        // A different run, or a fresh start after "Start a new assessment":
        // keep whichever was touched last (a new device is dated 1970).
        if (new Date(local.updatedAt) >= new Date(review.updatedAt)) return;
        const next = fromServer(review, introAnswers);
        setState(next);
        setResults(null);
        setView(next.intakeDone ? { kind: "home" } : { kind: "intake" });
      },
      () => undefined,
    );
  }, [session, hydrated, resumeTick]);

  // Signed in before the first page (it can be the first thing they do):
  // their account's email fills the empty email field.
  useEffect(() => {
    if (!session?.email || str(stateRef.current.answers.intro_email)) return;
    setState((s) => ({ ...s, answers: { ...s.answers, intro_email: session.email } }));
  }, [session?.email]);

  useEffect(() => {
    setShowMissing(false);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view]);

  // Remember the open module, so a reload (F5) comes back to it. Not a
  // change to their answers, so updatedAt stays as it is.
  useEffect(() => {
    if (!hydrated) return;
    const openSection = view.kind === "section" ? view.key : "";
    setState((s) => (s.openSection === openSection ? s : { ...s, openSection }));
  }, [view, hydrated]);

  const stage = str(state.answers.stage) || null;
  const isIdea = stage === "idea";
  const isTech = !!stage && TECH_STAGES.has(stage);
  const sections = useMemo(() => checklistSections(qs, stage, state.plan), [qs, stage, state.plan]);
  const done = sections.filter((s) => sectionProgress(s, state.answers).done);
  const completedKey = done
    .flatMap((s) => s.questions.map((q) => q.id))
    .sort()
    .join(",");
  const planKey = planKeyOf(qs, sections, state.answers);
  const planUpToDate = !!state.plan && planKey === state.plannedKey;
  // Inside a context module the plan waits: it's recalculated when they
  // submit it (leave it with Back or Next), not while they type.
  const inContextModule = view.kind === "section" && !!sections.find((s) => s.key === view.key)?.context;
  const scopeDone = !!sections[0] && done.includes(sections[0]);

  // ── Plan: on the first visit, then each time a context module is
  //    submitted with changed answers. The backend applies the rules and
  //    asks the AI whether the answers call for more modules or questions.
  useEffect(() => {
    if (!isTech || !state.intakeDone || !state.reviewId || planUpToDate) return;
    if (state.plan && inContextModule) return;
    const reviewId = state.reviewId;
    const key = planKey;
    const hadPlan = !!state.plan;
    setPlanning(true);
    const before = new Map(
      checklistSections(qs, stage, stateRef.current.plan).map((s) => [s.key, new Set(s.questions.map((q) => q.id))]),
    );
    api
      .plan({ reviewId, answers: stateRef.current.answers })
      .then(
        ({ plan }) => {
          setState((s) => ({ ...s, plan, plannedKey: key }));
          if (!hadPlan) return;
          const marks = new Map<string, string>();
          for (const s of checklistSections(qs, stage, plan)) {
            const had = before.get(s.key);
            if (!had) {
              marks.set(s.key, "New");
              continue;
            }
            const added = s.questions.filter((q) => !had.has(q.id)).length;
            if (added) marks.set(s.key, `+${added} new question${added === 1 ? "" : "s"}`);
          }
          if (marks.size) setNewKeys(marks);
        },
        // Try again shortly: results wait for an up-to-date plan.
        () => setTimeout(() => setPlanRetry((n) => n + 1), 5000),
      )
      .finally(() => setPlanning(false));
  }, [isTech, state.intakeDone, state.reviewId, planKey, planUpToDate, inContextModule, planRetry]);

  // ── Running score: when the set of finished modules changes ─────────────
  async function rescore(key: string) {
    const { reviewId, answers } = stateRef.current;
    if (!reviewId || !isTech) return;
    try {
      const score = await api.score(reviewId, answers, key ? key.split(",") : []);
      setState((s) => ({ ...s, score, scoredKey: key }));
    } catch {
      // The score catches up on the next finished module.
    }
  }
  useEffect(() => {
    if (!isTech || !state.intakeDone || !state.reviewId || completedKey === state.scoredKey) return;
    void rescore(completedKey);
  }, [completedKey, isTech, state.intakeDone, state.reviewId, state.scoredKey]);

  // Idea: AI examples for the question wording, once Product scope is done
  // (not stored; fetched again after a reload).
  useEffect(() => {
    if (!isIdea || !scopeDone || !state.reviewId || enrichment) return;
    api.enrich({ reviewId: state.reviewId, answers: state.answers }).then(
      ({ enrichment: e }) => {
        setEnrichment(e);
        if (e.whoGuess && !stateRef.current.answers.i3_who) {
          setState((s) => ({ ...s, answers: { ...s.answers, i3_who: e.whoGuess ?? undefined } }));
        }
      },
      () => undefined,
    );
  }, [isIdea, scopeDone, state.reviewId, enrichment]);

  // ── Autosave the checklist answers to the run (for signing in elsewhere) ─
  useEffect(() => {
    if (!state.intakeDone || !state.reviewId) return;
    const reviewId = state.reviewId;
    const answers = state.answers;
    const t = setTimeout(() => {
      api.progress({ reviewId, answers }).then(
        // Saved, unless they changed something while it was sending.
        () => setState((s) => (s.answers === answers && s.dirty ? { ...s, dirty: false } : s)),
        () => undefined,
      );
    }, 1500);
    return () => clearTimeout(t);
  }, [state.answers, state.intakeDone, state.reviewId]);

  function setAnswer(id: string, value: AnswerValue) {
    if (busy) return;
    // A different stage means different questions.
    const stageChanged = id === "stage" && stateRef.current.answers.stage !== value;
    if (stageChanged) {
      setEnrichment(null);
      setNewKeys(new Map());
    }
    setState((s) => {
      const answers = { ...s.answers, [id]: value };
      // A new stage shows a different set of concerns. Drop ones that no longer apply.
      if (stageChanged && typeof value === "string" && Array.isArray(answers.concerns)) {
        answers.concerns = concernsOf(answers.concerns, value);
      }
      return {
        ...s,
        answers,
        dirty: true,
        ...(stageChanged && { plan: null, plannedKey: "", score: null, scoredKey: "", intakeDone: false }),
        updatedAt: new Date().toISOString(),
      };
    });
  }

  // ── First page ───────────────────────────────────────────────────────────
  const intro = INTRO_PAGE;

  async function next() {
    if (busy) return;
    if (pageError(intro.questions, state.answers)) {
      setError(null);
      setShowMissing(true);
      const first = missingRequired(intro.questions, state.answers)[0];
      if (first) document.getElementById(`q-${first}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setShowMissing(false);
    setError(null);
    const answers = state.answers;
    setBusy("Saving…");
    try {
      const introDetails = {
        email: str(answers.intro_email),
        name: str(answers.intro_name),
        company: str(answers.intro_company) || undefined,
        role: str(answers.intro_role),
        stage: assessmentStage(answers.stage),
      };
      let reviewId = state.reviewId;
      const firstLead = !stateRef.current.leadTracked;
      // New run: creates the lead, including the concerns they picked.
      // Existing run (they edited their details): updates it, so the report
      // and the sign-in passcode use this email. Stage is saved here; later
      // answers still go through /progress.
      if (reviewId) await api.intro(reviewId, introDetails);
      else reviewId = (await api.start({ ...introDetails, concerns: concernsOf(answers.concerns, introDetails.stage) })).reviewId;
      // The lead now has their email. Invite them back.
      // A failed send still lets them into the checklist.
      const linkSent = firstLead
        ? api
            .emailAssessmentLink({
              email: introDetails.email,
              name: introDetails.name,
              link: new URL("/assessment", globalThis.location.origin).href,
            })
            .catch(() => undefined)
        : null;
      await linkSent;
      // Done: open the checklist. The Lead event fires once.
      if (firstLead) {
        trackMetaPixel("Lead", { content_name: "Spark Assessment", content_category: "Assessment Lead" });
      }
      update({ reviewId, intakeDone: true, leadTracked: true, dirty: false });
      setEditingDetails(false);
      setView({ kind: "home" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function showResults() {
    const { reviewId, answers } = stateRef.current;
    if (!reviewId || busy) return;
    setBusy("Building your report…");
    setError(null);
    try {
      setResults(await api.complete({ reviewId, answers }));
      setView({ kind: "results" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  function startOver() {
    setConfirmReset(false);
    clearAssessment();
    // Dated now, so signing in doesn't bring back the run they just left.
    setState({ ...emptyAssessment(), updatedAt: new Date().toISOString() });
    setResults(null);
    setEnrichment(null);
    setNewKeys(new Map());
    setEditingDetails(false);
    setView({ kind: "intake" });
  }

  async function signOut() {
    await supabase.auth.signOut();
    resumedFor.current = null;
  }

  // SPA-782: "assessment_step_viewed" for the checklist, each module and the
  // results. The four first-visit steps send it from IntakeWizard (1–4).
  const sectionIndex = view.kind === "section" ? sections.findIndex((s) => s.key === view.key) : -1;
  let viewStep: [number, string] | null = null;
  if (hydrated && state.intakeDone) {
    if (view.kind === "home") viewStep = [4, "checklist"];
    else if (view.kind === "section" && sectionIndex !== -1) viewStep = [5 + sectionIndex, `module:${view.key}`];
    else if (view.kind === "results" && results) viewStep = [5 + sections.length, "results"];
  }
  useStepViewed("assessment", viewStep?.[0] ?? 0, viewStep?.[1] ?? null);

  // ── Render ───────────────────────────────────────────────────────────────
  const spinner = (
    <div className="flex justify-center h-screen items-center mt-[-100px]">
      <Spinner className="size-10 text-accentThree" />
    </div>
  );
  if (!hydrated) return spinner;
  // Past the first page, the checklist needs the questionnaire.
  const onIntake = view.kind === "intake" || !state.intakeDone;
  if (!onIntake && loadError) return <p className="text-body text-text">{loadError}</p>;
  if (!onIntake && !qs) return spinner;

  const bar = (
    <AssessmentBar
      score={state.score}
      showScore={isTech && state.intakeDone}
      sectionsDone={state.intakeDone ? done.length : 0}
      sectionsTotal={state.intakeDone ? sections.length : 0}
      signedInEmail={session?.email || null}
      onSignOut={signOut}
    />
  );

  let body: React.ReactNode;
  if (view.kind === "results" && results && state.reviewId) {
    body = (
      <div className="space-y-6">
        <button
          type="button"
          className={linkClass}
          onClick={() => setView({ kind: "home" })}
          {...phAttrs("assessment-results-back", "Back to the checklist", "results")}
        >
          ← Back to the checklist
        </button>
        <ResultsView results={results} reviewId={state.reviewId} email={str(state.answers.intro_email)} />
      </div>
    );
  } else if (view.kind === "section" && state.intakeDone && sections.some((s) => s.key === view.key)) {
    const i = sections.findIndex((s) => s.key === view.key);
    const section = sections[i];
    const leave = () => {
      // Changed answers in a finished module count right away.
      if (section && sectionProgress(section, stateRef.current.answers).done) void rescore(completedKey);
      setNewKeys((keys) => {
        if (!keys.has(view.key)) return keys;
        const rest = new Map(keys);
        rest.delete(view.key);
        return rest;
      });
    };
    body = (
      <SectionView
        section={section}
        index={i}
        count={sections.length}
        answers={state.answers}
        onChange={setAnswer}
        enrichment={enrichment}
        onBack={() => {
          leave();
          setView({ kind: "home" });
        }}
        onNext={
          i < sections.length - 1
            ? () => {
                leave();
                setView({ kind: "section", key: sections[i + 1].key });
              }
            : null
        }
        // Last topic: back to the checklist, and never a re-check — new
        // questions right after "Finish" would feel like it never ends. The
        // current plan is taken as final (the last topic is a stage area
        // anyway: the context modules come first). Results still score
        // exactly what they answered.
        onFinish={() => {
          leave();
          setState((s) => (s.plan ? { ...s, plannedKey: planKey } : s));
          setView({ kind: "home" });
        }}
      />
    );
  } else if (view.kind !== "intake" && state.intakeDone) {
    body = (
      <div className="space-y-6">
        <ChecklistHome
          sections={sections}
          answers={state.answers}
          onOpen={(key) => setView({ kind: "section", key })}
          onResults={showResults}
          loadingResults={busy === "Building your report…"}
          error={error}
          bookingUrl={BOOKING_URL}
          canFinish={isIdea || (planUpToDate && !planning)}
          updating={planning}
          newKeys={newKeys}
        />
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <button
              type="button"
              className={linkClass}
              onClick={() => {
                setEditingDetails(true);
                setView({ kind: "intake" });
              }}
              {...phAttrs("assessment-edit-details", "Edit your details", "checklist")}
            >
              Edit your details
            </button>
            <button
              type="button"
              className={linkClass}
              onClick={() => setConfirmReset(true)}
              {...phAttrs("assessment-start-over", "Start a new assessment", "checklist")}
            >
              Start a new assessment
            </button>
          </p>
          {session?.email ? null : (
            <div className="ml-auto">
              <SignInToSave defaultEmail={str(state.answers.intro_email)} />
            </div>
          )}
        </div>
        <StartOverDialog open={confirmReset} onOpenChange={setConfirmReset} onConfirm={startOver} signedIn={!!session} />
      </div>
    );
  } else {
    body = (
      <IntakePage
        title={intro.title}
        copy={intro.copy}
        questions={intro.questions}
        answers={state.answers}
        onChange={setAnswer}
        busy={busy}
        showMissing={showMissing}
        error={error}
        onNext={next}
        onBack={state.intakeDone ? () => setView({ kind: "home" }) : null}
        fullForm={editingDetails}
      />
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-32 space-y-10">
      {/* The score and sign-in stay off the first form. They appear once
          the checklist is available. */}
      {state.intakeDone ? bar : null}
      {body}
    </div>
  );
}

// "Start a new assessment?" in the site's look, instead of the browser's
// confirm(). Escape or Cancel close it.
function StartOverDialog({
  open,
  onOpenChange,
  onConfirm,
  signedIn,
}: Readonly<{ open: boolean; onOpenChange: (open: boolean) => void; onConfirm: () => void; signedIn: boolean }>) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-none border-text/20 bg-base p-6 text-text font-body sm:p-8">
        <AlertDialogHeader className="gap-3">
          <AlertDialogTitle className="text-heading2 font-bold text-text">Start a new assessment?</AlertDialogTitle>
          <AlertDialogDescription className="text-smalltext text-text/75">
            Your current answers will be cleared and you'll start again from the first step.
            {signedIn && " You'll stay signed in."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3 pt-2">
          <AlertDialogCancel
            className={`${buttonClass} h-auto rounded-none bg-transparent shadow-none hover:bg-transparent`}
            {...phAttrs("assessment-start-over-cancel", "Keep my answers", "checklist")}
          >
            Keep my answers
          </AlertDialogCancel>
          <AlertDialogAction
            className={`${nextButtonClass} h-auto rounded-none hover:bg-accentOne`}
            onClick={onConfirm}
            {...phAttrs("assessment-start-over-confirm", "Start over", "checklist")}
          >
            Start over
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

type IntakeProps = {
  title: string;
  copy?: string;
  questions: Question[];
  answers: Answers;
  onChange: (id: string, value: AnswerValue) => void;
  busy: string | null;
  showMissing: boolean;
  error: string | null;
  onNext: () => void;
  // Set when they came back to edit their details from the checklist.
  onBack: (() => void) | null;
  // The full form they already filled. A first visit uses the three steps.
  fullForm: boolean;
};

function IntakePage({
  title,
  copy,
  questions,
  answers,
  onChange,
  busy,
  showMissing,
  error,
  onNext,
  onBack,
  fullForm,
}: Readonly<IntakeProps>) {
  if (!fullForm) {
    return (
      <IntakeWizard
        questions={questions}
        answers={answers}
        onChange={onChange}
        busy={busy}
        showMissing={showMissing}
        error={error}
        onNext={onNext}
      />
    );
  }

  // Recomputed as they answer, so the message and highlights clear on their own.
  const validation = showMissing ? pageError(questions, answers) : null;
  const missing = new Set(showMissing ? missingRequired(questions, answers) : []);
  const message = validation ?? error;

  return (
    <form
      className="space-y-10"
      onSubmit={(e) => {
        e.preventDefault();
        onNext();
      }}
    >
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-accentThree font-bold">A quick introduction</p>
        <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">{title}</h1>
        {copy && <p className="text-body text-text/75">{copy}</p>}
      </header>

      {/* Locked while saving, so what's sent is what's on screen. */}
      <fieldset
        disabled={!!busy}
        aria-busy={!!busy}
        className={`space-y-8 transition-opacity ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        {questions
          .filter((q) => isShown(q, answers))
          .map((q) => (
            <QuestionField
              key={q.id}
              question={q}
              answers={answers}
              onChange={onChange}
              missing={missing.has(q.id)}
              hideRequiredMark
              phStep="edit_details"
            />
          ))}
      </fieldset>

      {message && (
        <p role="alert" className="text-smalltext text-red-400">
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        {onBack && (
          <button
            type="button"
            className={buttonClass}
            onClick={onBack}
            disabled={!!busy}
            {...phAttrs("assessment-edit-details-back", "Back", "edit_details")}
          >
            Back
          </button>
        )}
        <button
          type="submit"
          className={`${nextButtonClass} inline-flex items-center gap-2`}
          disabled={!!busy}
          {...phAttrs("assessment-edit-details-continue", "Continue to your checklist", "edit_details")}
        >
          {busy && <Spinner className="size-4" />}
          {busy ?? "Continue to your checklist"}
        </button>
      </div>
    </form>
  );
}

// First visit only. The value of the report sits above the question, and
// why this step is being asked is in that same line. Stage moves on as soon
// as it's chosen. Concerns, company, and role wait for Continue. The lead
// is created only from the last button.
const WIZARD_STEPS: { name: string; ids: string[]; kicker: string; title: string; body: string }[] = [
  {
    name: "stage",
    ids: ["stage"],
    kicker: "Free code review & report",
    title: "From vibe coded to production ready",
    body: "Find the gaps between a product that demos well and one your business can rely on.",
  },
  {
    name: "concerns",
    ids: ["concerns"],
    kicker: "Prevalent risks",
    title: "Where should we start?",
    body: "Pick what weighs most on your mind. We'll start there, but the assessment still covers everything.",
  },
  {
    name: "company_role",
    ids: ["intro_company", "intro_role"],
    kicker: "Who you are",
    title: "A report written for you",
    body: "Whether you own the software, the product, or the whole company, the report has to make sense for you.",
  },
  {
    name: "contact",
    ids: ["intro_name", "intro_email"],
    kicker: "Your personalized report",
    title: "Where should we send your report?",
    body: "We'll send you a link to your assessment so you can work on it at your own pace, and a final copy of your report when you're done as well.",
  },
];

// Order is the order shown. A concern is listed only for the stages in `stages`.
const CONCERN_OPTIONS: { value: string; label: string; stages: readonly AssessmentStage[] }[] = [
  { value: "not_ready_for_launch", label: "Not be ready for launch?", stages: ["idea", "building"] },
  { value: "no_users", label: "Struggle to get users?", stages: ["idea", "building", "mvp"] },
  { value: "get_hacked", label: "Get hacked?", stages: ["building", "mvp", "scaling"] },
  { value: "break_on_features", label: "Break when you add features?", stages: ["idea", "building", "mvp", "scaling"] },
  { value: "go_down_silently", label: "Go down silently?", stages: ["mvp", "scaling"] },
  { value: "slow_with_users", label: "Slow down with a lot of users?", stages: ["idea", "scaling"] },
  { value: "cost_too_much", label: "Cost too much to run?", stages: ["idea", "mvp", "scaling"] },
  { value: "no_revenue", label: "Not generate revenue?", stages: ["idea", "building", "mvp"] },
  { value: "leak_user_data", label: "Leak your users' data?", stages: ["idea", "mvp", "scaling"] },
  { value: "fail_enterprise_review", label: "Fail an enterprise review?", stages: ["idea", "building", "mvp", "scaling"] },
  { value: "messy_for_ai", label: "Get too messy for AI to handle?", stages: ["building", "mvp", "scaling"] },
  { value: "lose_data", label: "Lose data with no backup?", stages: ["scaling"] },
  { value: "fail_compliance", label: "Be out of compliance (GDPR, HIPAA, SOC 2)?", stages: ["idea", "mvp", "scaling"] },
  { value: "risky_ai", label: "Give wrong or risky AI answers?", stages: ["building", "mvp", "scaling"] },
  { value: "ship_slowly", label: "Ship features too slowly?", stages: ["scaling"] },
  { value: "churning_users", label: "Lose users after signup?", stages: ["scaling"] },
  { value: "hard_to_use", label: "Become hard to use over time?", stages: ["scaling"] },
  { value: "glitch_on_mobile", label: "Glitch on mobile?", stages: ["building", "mvp"] },
  { value: "hard_to_hand_off", label: "Be hard to hand to a new developer?", stages: ["building"] },
  { value: "investor_diligence", label: "Fail investor due diligence?", stages: ["idea", "building", "mvp"] },
  { value: "bad_reviews", label: "Get bad reviews?", stages: ["mvp"] },
  { value: "bots_and_spam", label: "Get abused by bots or spammers?", stages: ["scaling"] },
  { value: "vendor_locked", label: "Get vendor locked?", stages: ["scaling"] },
  { value: "nobody_will_pay", label: "Solve a problem nobody will pay for?", stages: ["idea", "building"] },
  { value: "miss_user_needs", label: "Miss what users actually need?", stages: ["idea", "building", "mvp"] },
  { value: "confusing_for_new_users", label: "Be unintuitive for new users?", stages: ["building", "mvp"] },
];

function concernsForStage(stage: string | undefined) {
  return CONCERN_OPTIONS.filter((option) => !!stage && option.stages.includes(stage as AssessmentStage));
}

function concernsQuestion(stage: AnswerValue | undefined): Question {
  return {
    id: "concerns",
    text: "Are you worried your app will...",
    type: "multi",
    required: true,
    options: concernsForStage(typeof stage === "string" ? stage : undefined).map(({ value, label }) => ({ value, label })),
  };
}

const WIZARD_LABELS: Record<string, string> = {
  intro_company: "Which company do you work for?",
  intro_name: "What's your name?",
};

function wizardQuestion(q: Question): Question {
  const text = WIZARD_LABELS[q.id];
  if (q.id === "intro_company") return { ...q, text: text ?? q.text, required: true };
  if (!text) return q;
  return { ...q, text };
}

function stepForAnswers(answers: Answers): number {
  if (!isAnswered(answers.stage)) return 0;
  if (concernsOf(answers.concerns, str(answers.stage)).length === 0) return 1;
  if (!isAnswered(answers.intro_company) || !isAnswered(answers.intro_role)) return 2;
  return 3;
}

function IntakeWizard({
  questions,
  answers,
  onChange,
  busy,
  showMissing,
  error,
  onNext,
}: Readonly<Omit<IntakeProps, "title" | "copy" | "onBack" | "fullForm">>) {
  const [step, setStep] = useState(() => stepForAnswers(answers));
  const [concernsMissing, setConcernsMissing] = useState(false);
  const [detailsMissing, setDetailsMissing] = useState(false);
  const stepMeta = WIZARD_STEPS[step];
  const shown =
    step === 1
      ? [concernsQuestion(answers.stage)]
      : stepMeta.ids.flatMap((id) => {
          const q = questions.find((item) => item.id === id);
          return q && isShown(q, answers) ? [wizardQuestion(q)] : [];
        });
  const validation = showMissing ? pageError(shown, answers) : null;
  const missing = new Set(showMissing ? missingRequired(shown, answers) : []);
  const pickedConcerns = concernsOf(answers.concerns, str(answers.stage));
  if (concernsMissing && pickedConcerns.length === 0) missing.add("concerns");
  if (detailsMissing) for (const id of missingRequired(shown, answers)) missing.add(id);
  const concernsError =
    concernsMissing && pickedConcerns.length === 0 ? "Pick at least one. It's highlighted above." : null;
  const detailsError = detailsMissing ? pageError(shown, answers) : null;
  const message = validation ?? concernsError ?? detailsError ?? (step === 3 ? error : null);

  const go = (nextStep: number) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // SPA-782: steps 1–4 of the assessment.
  useStepViewed("assessment", step, stepMeta.name);

  useEffect(() => {
    const id = step === 2 ? "intro_company" : step === 3 ? "intro_name" : null;
    if (!id) return;
    const frame = requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`#q-${id} input`)?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  const onWizardChange = (id: string, value: AnswerValue) => {
    onChange(id, value);
    if (id === "concerns" && Array.isArray(value) && value.length > 0) setConcernsMissing(false);
    if (step === 0 && id === "stage" && isAnswered(value)) go(1);
  };

  const continueConcerns = () => {
    if (pickedConcerns.length === 0) {
      setConcernsMissing(true);
      document.getElementById("q-concerns")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setConcernsMissing(false);
    go(2);
  };

  const continueDetails = () => {
    if (pageError(shown, answers)) {
      setDetailsMissing(true);
      const first = missingRequired(shown, answers)[0];
      if (first) document.getElementById(`q-${first}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setDetailsMissing(false);
    go(3);
  };

  const submit = () => {
    if (!isAnswered(answers.stage)) {
      go(0);
      return;
    }
    if (concernsOf(answers.concerns, str(answers.stage)).length === 0) {
      setConcernsMissing(true);
      go(1);
      return;
    }
    if (!isAnswered(answers.intro_company) || !isAnswered(answers.intro_role)) {
      setDetailsMissing(true);
      go(2);
      return;
    }
    onNext();
  };

  return (
    <form
      id="intake-wizard"
      className="scroll-mt-32 space-y-10"
      onSubmit={(e) => {
        e.preventDefault();
        if (step === 1) continueConcerns();
        if (step === 2) continueDetails();
        if (step === 3) submit();
      }}
    >
      <div className="flex items-center gap-3" aria-hidden="true">
        {WIZARD_STEPS.map((item, i) => (
          <span key={item.kicker} className={`h-1 w-10 ${i <= step ? "bg-accentOne" : "bg-text/15"}`} />
        ))}
      </div>
      <p className="sr-only">
        Step {step + 1} of {WIZARD_STEPS.length}
      </p>

      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-accentThree font-bold">{stepMeta.kicker}</p>
        <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">{stepMeta.title}</h1>
        <p className="text-body text-text/75">{stepMeta.body}</p>
      </header>

      <fieldset
        disabled={!!busy}
        aria-busy={!!busy}
        className={`space-y-8 transition-opacity ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        {shown.map((q) => (
          <QuestionField
            key={q.id}
            question={q}
            answers={answers}
            onChange={onWizardChange}
            missing={missing.has(q.id)}
            hideRequiredMark
            advances={q.id === "stage"}
            previewCount={step === 1 ? 6 : undefined}
            phStep={stepMeta.name}
          />
        ))}
      </fieldset>

      {message && (
        <p role="alert" className="text-smalltext text-red-400">
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        {step > 0 && (
          <button
            type="button"
            className={linkClass}
            onClick={() => go(step - 1)}
            disabled={!!busy}
            {...phAttrs(`assessment-${stepMeta.name}-back`, "Back", stepMeta.name)}
          >
            Back
          </button>
        )}
        {(step === 1 || step === 2) && (
          <button
            type="submit"
            className={`${nextButtonClass} ml-auto`}
            disabled={!!busy}
            {...phAttrs(`assessment-${stepMeta.name}-continue`, "Continue", stepMeta.name)}
          >
            Continue
          </button>
        )}
        {step === 3 && (
          <button
            type="submit"
            className={`${nextButtonClass} ml-auto inline-flex items-center gap-2`}
            disabled={!!busy}
            {...phAttrs("assessment-contact-submit", "Access your Assessment", stepMeta.name)}
          >
            {busy && <Spinner className="size-4" />}
            {busy ?? "Access your Assessment"}
          </button>
        )}
      </div>
    </form>
  );
}

