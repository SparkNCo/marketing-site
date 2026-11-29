import React, { lazy } from "react";
import type { FormIslandProps } from "./utils/interfaces";

/* ───────────────── Types ───────────────── */

export type FormStep = "initial" | "features";

/* ───────────────── Lazy steps ───────────────── */
const StepOne = lazy(() => import("./DealForm"));

/* ───────────────── Component ───────────────── */

const FormIsland: React.FC<FormIslandProps> = ({ page, onPageChange }) => {
  return (
    <div className="bg-secondary">
      <StepOne page={page} onPageChange={onPageChange} />
    </div>
  );
};

export default FormIsland;
