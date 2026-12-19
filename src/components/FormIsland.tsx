import React, { lazy } from "react";
import type { FormIslandProps } from "./utils/interfaces";

/* ───────────────── Types ───────────────── */

export type FormStep = "initial" | "features";

/* ───────────────── Lazy steps ───────────────── */
const StepOne = lazy(() => import("./DealForm"));

/* ───────────────── Component ───────────────── */

const FormIsland: React.FC<FormIslandProps> = ({ page, onPageChange, path }) => {
  return (
    <div className="bg-text">
      <StepOne page={page} onPageChange={onPageChange} path={path} />
    </div>
  );
};

export default FormIsland;
