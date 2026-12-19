"use client";

import FormIsland from "../components/FormIsland";
import type { IntakePath } from "../components/landing/engagementPath";

export default function IndexShell({
  page,
  onPageChange,
  path = "build",
}: {
  page: number;
  onPageChange: (page: number) => void;
  path?: IntakePath;
}) {
  return (
    <div className="">
      <FormIsland
        submissionId=""
        initialStep="initial"
        page={page}
        onPageChange={onPageChange}
        path={path}
      />
    </div>
  );
}
