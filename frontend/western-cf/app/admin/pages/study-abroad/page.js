"use client";
import { Suspense } from "react";
import StudyAbroadEditor from "../../../../admin-panel/components/study-abroad/StudyAbroadEditor";

export default function StudyAbroadPage() {
  return (
    <Suspense
      fallback={
        <div className="admin-card" style={{ padding: 40, textAlign: "center" }}>
          <p style={{ color: "var(--text-secondary)" }}>Loading Study Abroad…</p>
        </div>
      }
    >
      <StudyAbroadEditor />
    </Suspense>
  );
}