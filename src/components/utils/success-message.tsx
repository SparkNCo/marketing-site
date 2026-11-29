"use client";

import { Mail } from "lucide-react";

export function SuccessMessage() {
  return (
    <div className="space-y-8 border-2 border-primary/60 p-6 md:p-8">
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-primary">You&apos;re booked</p>
        <h1 className="text-heading1 font-bold leading-tight text-foreground md:text-[48px]">
          You&apos;re all set
        </h1>
        <p className="text-body text-foreground/85">
          We&apos;ve received your information and confirmed your discovery call.
        </p>
      </header>

      <div className="flex items-center gap-3 text-smalltext text-foreground/85">
        <Mail className="size-5 shrink-0 text-primary" />
        <p>We&apos;ll send you an email with next steps.</p>
      </div>
    </div>
  );
}
