"use client";

import { useState } from "react";
import SeverityBadge from "@/components/clinician/SeverityBadge";

// Owner: Wallace
function formatDate(dateValue) {
  if (!dateValue) return "Unknown date";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Unknown date";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function EntryCard({ entry }) {
  const [expanded, setExpanded] = useState(false);

  const symptoms = Array.isArray(entry.symptoms) ? entry.symptoms : [];

  return (
    <div
      onClick={() => setExpanded((prev) => !prev)}
      className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs cursor-pointer hover:border-gray-300 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-gray-900">{formatDate(entry.createdAt)}</p>
          {entry.duration && (
            <p className="text-xs text-gray-400 mt-0.5">
              Duration: {entry.duration}
            </p>
          )}
        </div>
        <SeverityBadge severity={entry.severity} />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-2.5">
        {symptoms.length > 0 ? (
          symptoms.map((symptom) => (
            <span
              key={symptom}
              className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              {symptom}
            </span>
          ))
        ) : (
          <span className="text-sm text-gray-400">No symptoms listed</span>
        )}
      </div>

      {entry.comment && (
        <p
          className={`text-sm text-gray-500 mt-2.5 ${
            expanded ? "" : "truncate"
          }`}
        >
          {entry.comment}
        </p>
      )}

      {entry.reviewed && (
        <p className="text-xs font-medium text-teal-700 mt-2">
          ✓ Reviewed by clinician
        </p>
      )}
    </div>
  );
}
