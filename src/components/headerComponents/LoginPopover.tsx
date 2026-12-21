"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppProvider";
import { X } from "lucide-react";
import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../../lib/supabaseFunctionsUrl";
import { useDialogFocus } from "../../hooks/use-dialog-focus";

type AuthPopoverProps = {
  mode: "light" | "dark";
};

type View = "login" | "forgot" | "sent";

export default function LoginPopover({ mode }: Readonly<AuthPopoverProps>) {
  const { login } = useApp();

  const [show, setShow] = useState(false);
  const [view, setView] = useState<View>("login");

  // login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // forgot state
  const [resetEmail, setResetEmail] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const closePopover = () => {
    setShow(false);
    setView("login");
    setEmail("");
    setPassword("");
    setLoginError("");
    setResetEmail("");
    setResetError("");
  };

  const dialogRef = useDialogFocus<HTMLDivElement>(show, closePopover);

  // Switching view unmounts the button that had focus: move it to the new view.
  useEffect(() => {
    if (!show) return;
    dialogRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [view]);

  const handleLogin = async () => {
    setLoginLoading(true);
    setLoginError("");

    const errorMessage = await login(email, password);

    if (errorMessage) {
      setLoginError(errorMessage);
      setLoginLoading(false);
      return;
    }

    closePopover();
    setLoginLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    setResetError("");

    try {
      const res = await fetch(supabaseFunctionsUrl("reset-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json", ...supabaseFunctionsAuthHeaders() },
        body: JSON.stringify({
          email: resetEmail,
          redirectTo: `${globalThis.location.origin}/reset-password`,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setResetError(
          data?.message ?? "Could not send reset email. Try again.",
        );
        return;
      }

      setView("sent");
    } catch {
      setResetError("Could not send reset email. Try again.");
    } finally {
      setResetLoading(false);
    }
  };

  // Fixed brand colors — do not follow navbar scroll mode.
  const inputClass =
    "w-full rounded-none px-4 py-2.5 text-sm outline-none transition border border-text/15 bg-white text-text focus:border-text/40";

  const primaryButtonClass =
    "w-full rounded-none py-2.5 text-sm font-medium transition active:scale-[0.98] bg-text text-base hover:bg-text/90 disabled:opacity-50";

  // Opposite of navbar: charcoal on sand navbar, sand on charcoal navbar.
  // Button text matches the navbar fill.
  const triggerClass =
    mode === "dark"
      ? "bg-base text-text hover:opacity-90"
      : "bg-text text-base hover:opacity-90";

  return (
    <div className="relative z-10">
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={show}
        className={`cursor-pointer border-none px-6 py-2 text-smalltext transition ${triggerClass}`}
      >
        Login
      </button>

      {show && (
        <>
          {/* Overlay */}
          {/* Mouse-only backdrop: keyboard users close with Escape or the X button. */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-base backdrop-blur-sm w-full border-none p-0"
            onClick={closePopover}
          />

          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-dialog-title"
            aria-describedby="login-dialog-description"
            tabIndex={-1}
            className={`
              fixed z-50 outline-none
              top-24 left-0 right-0 mx-auto
              w-full max-w-md
              lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:translate-y-1/2
            `}
          >
            <div className="w-full rounded-none border border-text/20 bg-base p-6 shadow-2xl text-text">
              {/* Header */}
              <div className="mb-4 flex items-start justify-between">
                <div>
                  {view === "login" && (
                    <>
                      <h3 id="login-dialog-title" className="text-lg font-semibold">Welcome back</h3>
                      <p id="login-dialog-description" className="text-xs opacity-70">Sign in to continue</p>
                    </>
                  )}
                  {view === "forgot" && (
                    <>
                      <h3 id="login-dialog-title" className="text-lg font-semibold">
                        Reset your password
                      </h3>
                      <p id="login-dialog-description" className="text-xs opacity-70">
                        We'll send you a reset link
                      </p>
                    </>
                  )}
                  {view === "sent" && (
                    <>
                      <h3 id="login-dialog-title" className="text-lg font-semibold">
                        Check your inbox
                      </h3>
                      <p id="login-dialog-description" className="text-xs opacity-70">Reset link sent</p>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={closePopover}
                  aria-label="Close"
                  className="opacity-50 hover:opacity-100 transition bg-transparent border-none p-0 cursor-pointer"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {/* Login view */}
              {view === "login" && (
                <div className="space-y-3">
                  <label htmlFor="login-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="login-email"
                    data-autofocus
                    type="email"
                    autoComplete="email"
                    aria-required="true"
                    aria-invalid={loginError ? true : undefined}
                    aria-describedby={loginError ? "login-error" : undefined}
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />

                  <label htmlFor="login-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    aria-required="true"
                    aria-invalid={loginError ? true : undefined}
                    aria-describedby={loginError ? "login-error" : undefined}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    className={inputClass}
                  />

                  {loginError && (
                    <p id="login-error" role="alert" className="text-xs text-red-500 bg-red-500/10 px-3 py-2">
                      {loginError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleLogin}
                    disabled={loginLoading}
                    className={primaryButtonClass}
                  >
                    {loginLoading ? "Signing in…" : "Sign in"}
                  </button>

                  <div className="mt-1 text-center">
                    <button
                      type="button"
                      onClick={() => setView("forgot")}
                      className="text-xs opacity-60 hover:opacity-100 transition bg-transparent border-none cursor-pointer"
                    >
                      Forgot your password?
                    </button>
                  </div>
                </div>
              )}

              {/* Forgot view */}
              {view === "forgot" && (
                <form onSubmit={handleForgotPassword} className="space-y-3">
                  <label htmlFor="reset-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="reset-email"
                    data-autofocus
                    type="email"
                    autoComplete="email"
                    aria-invalid={resetError ? true : undefined}
                    aria-describedby={resetError ? "reset-error" : undefined}
                    placeholder="Email address"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className={inputClass}
                  />

                  {resetError && (
                    <p id="reset-error" role="alert" className="text-xs text-red-500 bg-red-500/10 px-3 py-2">
                      {resetError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={resetLoading}
                    className={primaryButtonClass}
                  >
                    {resetLoading ? "Sending…" : "Send link"}
                  </button>

                  <div className="mt-1 text-center">
                    <button
                      type="button"
                      onClick={() => setView("login")}
                      className="text-xs opacity-60 hover:opacity-100 transition bg-transparent border-none cursor-pointer"
                    >
                      Back to sign in
                    </button>
                  </div>
                </form>
              )}

              {/* Sent view */}
              {view === "sent" && (
                <div className="space-y-4">
                  <p className="text-sm opacity-70">
                    A reset link has been sent to{" "}
                    <span className="font-medium text-text">{resetEmail}</span>.
                  </p>
                  <button
                    type="button"
                    data-autofocus
                    onClick={closePopover}
                    className={primaryButtonClass}
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
