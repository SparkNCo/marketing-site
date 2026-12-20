"use client";

import { supabaseFunctionsAuthHeaders, supabaseFunctionsUrl } from "../../lib/supabaseFunctionsUrl";
import { useState } from "react";
import { SignatureModal } from "./SignatureModal";
import { CheckCircle, Phone } from "lucide-react";
import { backButtonClass, continueButtonClass } from "../landing/components/NextFormButton";

export default function CtaProposal({
  proposalId,
  signature_url,
}: Readonly<{
  proposalId: string;
  signature_url: string;
}>) {
  const [open, setOpen] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [isSigned, setIsSigned] = useState(false);

  const handleConfirmSignature = async (signatureBase64: string) => {
    try {
      setIsSigning(true);

      const res = await fetch(supabaseFunctionsUrl("proposals"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...supabaseFunctionsAuthHeaders(),
        },
        body: JSON.stringify({
          proposalId,
          signatureBase64,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to sign proposal");
      }

      const data = await res.json();
      if (data.signatureUrl) {
        setIsSigned(true);
      }
    } catch (err) {
      console.error(err);
      alert("Could not save signature. Please try again.");
    } finally {
      setIsSigning(false);
    }
  };

  const onScheduleCall = () => {
    window.open(
      "https://cal.com/kabir-malkani-glnivq/consult",
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="mt-10">
      <section className="space-y-6 border-2 border-accentOne/60 p-6 md:p-8">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.2em] text-accentThree font-bold">Next step</p>
          <h2 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
            Ready to build
          </h2>
          <p className="text-body text-text/75">
            Launch your product with Spark & Co&apos;s fully managed software delivery.
          </p>
        </header>

        <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isSigning}
            onClick={() => {
              if (!isSigned && !signature_url) {
                setOpen(true);
              }
            }}
            className={continueButtonClass}
          >
            <CheckCircle className="size-5" />
            {isSigned || signature_url ? "Proposal accepted" : "Accept proposal"}
          </button>

          <button type="button" onClick={onScheduleCall} className={backButtonClass}>
            <Phone className="mr-2 inline size-5" />
            Request a call
          </button>
        </div>
      </section>

      <SignatureModal
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirmSignature}
      />
    </div>
  );
}
