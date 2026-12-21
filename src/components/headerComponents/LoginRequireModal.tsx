"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { supabase } from "../../pages/api/submissions/server";
import { useApp } from "../../lib/AppProvider";
import { useDialogFocus } from "../../hooks/use-dialog-focus";

export default function LoginRequiredModal() {
  const { login } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // No close: the proposal stays hidden until they sign in.
  const dialogRef = useDialogFocus<HTMLDivElement>(true);

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data.user?.email) {
      login(data.user.email);
    }

    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-base/60 backdrop-blur-sm animate-fade-in">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-required-title"
        aria-describedby="login-required-description"
        tabIndex={-1}
        className="rounded-xl outline-none bg-text text-center space-y-8 py-8 px-10 max-w-lg w-full shadow-2xl"
      >
        {/* Icon */}
        <div className="mx-auto w-28 h-28 rounded-full bg-accentOne/10 flex items-center justify-center">
          <Lock className="w-16 h-16 text-neutralOne" aria-hidden="true" />
        </div>

        {/* Text */}
        <div className="space-y-3">
          <h2 id="login-required-title" className="text-4xl font-bold text-title">Login required</h2>

          <p id="login-required-description" className="text-2xl text-text">
            Please sign in to access this proposal.
          </p>
        </div>

        {/* FORM */}
        <div className="space-y-4">
          <label htmlFor="login-required-email" className="sr-only">
            Email
          </label>
          <input
            id="login-required-email"
            type="email"
            autoComplete="email"
            aria-required="true"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-required-error" : undefined}
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full  px-4 py-3 text-lg bg-black text-base border border-border focus:outline-none focus:ring-2 focus:ring-accentOne"
          />

          <label htmlFor="login-required-password" className="sr-only">
            Password
          </label>
          <input
            id="login-required-password"
            type="password"
            autoComplete="current-password"
            aria-required="true"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-required-error" : undefined}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full  px-4 py-3 text-lg bg-black text-base border border-border focus:outline-none focus:ring-2 focus:ring-accentOne"
          />

          {error && (
            <p id="login-required-error" role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="w-full rounded-full bg-accentThree text-neutralOne py-3 text-lg font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
