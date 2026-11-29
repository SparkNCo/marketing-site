"use client";

import { useRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { X } from "lucide-react";

type SignatureModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: (signature: string) => void;
};

export function SignatureModal({
  open,
  onClose,
  onConfirm,
}: Readonly<SignatureModalProps>) {
  const sigRef = useRef<SignatureCanvas | null>(null);

  if (!open) return null;

  const handleClear = () => {
    sigRef.current?.clear();
  };

  const handleConfirm = () => {
    if (!sigRef.current || sigRef.current.isEmpty()) return;

    const signatureData = sigRef.current.toDataURL("image/png");
    onConfirm(signatureData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-xl space-y-6 border-2 border-foreground/30 bg-background p-6 text-foreground">
        <div className="flex items-center justify-between">
          <h2 className="text-heading2 font-bold text-foreground">Sign the proposal</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="size-6 text-foreground" />
          </button>
        </div>

        <div className="border-2 border-foreground/20 bg-foreground">
          <SignatureCanvas
            ref={sigRef}
            penColor="black"
            canvasProps={{
              className: "h-48 w-full",
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleClear}
            className="border-2 border-foreground px-6 py-3 text-smalltext font-semibold text-foreground hover:border-primary hover:text-primary"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="bg-primary px-6 py-3 text-smalltext font-bold text-black hover:opacity-90"
          >
            Confirm signature
          </button>
        </div>
      </div>
    </div>
  );
}
