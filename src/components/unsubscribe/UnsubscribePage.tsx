import { useState } from "react";
import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../../lib/supabaseFunctionsUrl";

// SPA-783: the "Unsubscribe" link in the nurture emails
// (portal: supabase/functions/lead-cadence). It asks before stopping them:
// mail scanners open links on their own, and that alone mustn't unsubscribe.
type State = "idle" | "sending" | "done" | "error";

export default function UnsubscribePage({ token }: Readonly<{ token: string }>) {
  const [state, setState] = useState<State>(token ? "idle" : "error");

  const unsubscribe = async () => {
    setState("sending");
    try {
      const res = await fetch(supabaseFunctionsUrl("lead-cadence/unsubscribe"), {
        method: "POST",
        headers: { "Content-Type": "application/json", ...supabaseFunctionsAuthHeaders() },
        body: JSON.stringify({ token }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-base px-6">
      <div className="w-full max-w-sm space-y-6 rounded-lg border border-border bg-text p-8 shadow-xl">
        <img src="/buildwithsparkSvg1.svg" alt="spark/co" className="mx-auto h-20 w-20 object-contain" />
        {state === "done" ? (
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-base">You're unsubscribed</h1>
            <p className="text-sm text-muted-base">You won't get these emails from us anymore.</p>
          </div>
        ) : state === "error" ? (
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-base">This link didn't work</h1>
            <p className="text-sm text-muted-base">
              Reply to any of our emails and we'll take you off the list.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <h1 className="text-xl font-semibold text-base">Unsubscribe</h1>
              <p className="text-sm text-muted-base">Stop getting follow-up emails from Spark/Co?</p>
            </div>
            <button
              type="button"
              onClick={unsubscribe}
              disabled={state === "sending"}
              className="w-full rounded bg-accentThree px-4 py-2 text-sm font-semibold text-neutralOne transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {state === "sending" ? "Unsubscribing…" : "Unsubscribe"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
