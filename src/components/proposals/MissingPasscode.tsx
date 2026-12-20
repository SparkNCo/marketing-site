"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Settings, XCircle } from "lucide-react";

type LoadingWrapperProps = {
  children?: ReactNode;
  label?: string;
};

const PASSCODE_SLOT_KEYS = ["slot-0", "slot-1", "slot-2", "slot-3", "slot-4", "slot-5"];

export const MissingPasscode = () => {
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const passcode = code.join("");

  useEffect(() => {
    if (passcode.length === 6 && !code.includes("")) {
      window.location.href = `/proposal?mode=features&passcode=${passcode}`;
    }
  }, [passcode, code]);

  const handleChange = (value: string, index: number) => {
    if (!/^[a-zA-Z0-9]?$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value.toUpperCase();
    setCode(newCode);

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl -mt-24 items-center px-6 font-body sm:-mt-[6.5rem]">
      <div className="w-full space-y-8 border-2 border-accentOne/60 p-6 md:p-8">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.2em] text-accentThree font-bold">Proposal</p>
          <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
            Passcode missing
          </h1>
          <p className="text-body text-text/75">
            Enter the 6-character passcode from your email.
          </p>
        </header>

        <div className="flex justify-start gap-3">
          {PASSCODE_SLOT_KEYS.map((slotKey, index) => (
            <input
              key={slotKey}
              ref={(el) => { inputsRef.current[index] = el; }}
              type="text"
              maxLength={1}
              value={code[index]}
              autoFocus={index === 0}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="size-14 bg-white text-center text-body font-semibold text-text focus:outline-none focus:ring-2 focus:ring-accentOne"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export const InvalidPasscode = () => {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl -mt-24 items-center px-6 font-body sm:-mt-[6.5rem]">
      <div className="w-full space-y-6 border-2 border-accentOne/60 p-6 md:p-8">
        <XCircle className="size-10 text-neutralOne" />
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.2em] text-accentThree font-bold">Proposal</p>
          <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
            Access denied
          </h1>
          <p className="text-body text-text/75">
            We couldn&apos;t find a proposal for that passcode. Check the code or request a new link.
          </p>
        </header>
      </div>
    </div>
  );
};

export const ProposalInProgress = () => {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 font-body">
      <div className="w-full space-y-6 border-2 border-accentOne/60 p-6 md:p-8">
        <Settings className="size-10 animate-spin text-neutralOne [animation-duration:5.5s]" />
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.2em] text-accentThree font-bold">Proposal</p>
          <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
            Proposal in progress
          </h1>
          <p className="text-body text-text">
            We&apos;re still putting this together. Check back soon, and we&apos;ll let you know when it&apos;s ready.
          </p>
        </header>
      </div>
    </div>
  );
};

export const LoadingWrapper = ({
  children,
  label = "Loading",
}: LoadingWrapperProps) => {
  return (
    <div className="w-full flex items-center justify-center py-24">
      <div className="flex flex-col items-center gap-6">
        {/* Loader */}
        <div className="relative flex items-center justify-center">
          {/* Outer ring (bigger, thinner) */}
          <div className="absolute w-24 h-24 rounded-full border-2 border-accentOne/30 border-t-accentOne animate-spin [animation-duration:3.5s]" />

          {/* Inner ring (smaller, thicker) */}
          <div className="w-14 h-14 rounded-full border-4 border-accentOne/40 border-t-accentOne animate-spin [animation-duration:1.8s]" />
        </div>

        {/* Optional text */}
        <div className="text-center space-y-1">
          <p className="text-lg font-semibold text-neutralOne">{label}</p>
          {children && (
            <p className="text-sm text-muted-foreground">{children}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export const LoadingProposal = () => {
  return (
    <div className="flex min-h-screen w-full -mt-24 animate-fade-in items-center justify-center sm:-mt-[6.5rem]">
      <div className="flex flex-col items-center gap-6 ">
        <div className="relative flex items-center justify-center ">
          {/* Outer ring (bigger, thinner) */}
          <div className="absolute w-24 h-24 rounded-full border-2 border-accentOne/80 border-t-accentOne border-base border-r-accentOne animate-spin [animation-duration:1.2s]" />

          {/* Inner ring (smaller, thicker) */}
          <div className="w-14 h-14 rounded-full border-4 border-accentOne/60 border-base border-t-accentOne border-r-accentOne animate-spin [animation-duration:1.6s]" />
        </div>

        {/* Text */}
        <div className="space-y-1 text-center">
          <p className="text-body font-semibold text-text">Loading proposal…</p>
          <p className="text-smalltext text-text/75">Please wait a moment</p>
        </div>
      </div>
    </div>
  );
};
