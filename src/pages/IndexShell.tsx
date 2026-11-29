"use client";

import FormIsland from "../components/FormIsland";

export default function IndexShell({
  page,
  onPageChange,
}: {
  page: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="">
      <FormIsland
        submissionId=""
        initialStep="initial"
        page={page}
        onPageChange={onPageChange}
      />
    </div>
  );
}
