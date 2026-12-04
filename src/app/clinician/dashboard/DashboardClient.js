"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { postReviewedToggle } from "@/lib/postReviewedToggle";
import PatientSidebar from "@/components/clinician/PatientSidebar";
import PatientEntryList from "@/components/clinician/PatientEntryList";
import FilterChips from "./FilterChips";

const SEVERITY_THRESHOLD = 7;

export default function DashboardClient({ entries }) {
  const { user } = useAuth();
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedView, setSelectedView] = useState("all");
  const [pendingEntryIds, setPendingEntryIds] = useState(() => new Set());
  const [reviewError, setReviewError] = useState("");

  const [reviewedMap, setReviewedMap] = useState(() =>
    Object.fromEntries(entries.map((e) => [e.id, e.reviewed]))
  );

  function handleSelectPatient(patientId) {
    setSelectedPatientId((prev) => (prev === patientId ? null : patientId));
  }

  async function handleToggleReviewed(entry) {
    if (!user?.uid) {
      setReviewError("You must be signed in to update a review.");
      return;
    }

    const currentReviewed = reviewedMap[entry.id] ?? entry.reviewed;
    const reviewed = !currentReviewed;
    setReviewError("");
    setPendingEntryIds((prev) => new Set(prev).add(entry.id));
    setReviewedMap((prev) => ({ ...prev, [entry.id]: reviewed }));

    try {
      await postReviewedToggle({
        patientId: entry.patientId,
        logId: entry.id,
        reviewed,
        clinicianId: user.uid,
      });
    } catch {
      setReviewedMap((prev) => ({ ...prev, [entry.id]: currentReviewed }));
      setReviewError("Unable to update review status. Please try again.");
    } finally {
      setPendingEntryIds((prev) => {
        const next = new Set(prev);
        next.delete(entry.id);
        return next;
      });
    }
  }

  const entriesWithCurrentStatus = entries.map((e) => ({
    ...e,
    reviewed: reviewedMap[e.id],
  }));

  const patients = Array.from(
    entries
      .reduce((map, e) => {
        // for each entry, track this patient's WORST severity seen so far
        const existing = map.get(e.patientId);
        const maxSeverity = existing ? Math.max(existing.maxSeverity, e.severity) : e.severity;

        map.set(e.patientId, {
          patientId: e.patientId,
          patientName: e.patientName,
          maxSeverity, // used by PatientSidebar to color the status dot
        });
        return map;
      }, new Map())
      .values()
  );
  // one row per unique patient — Sarah Chen has two entries (7 and 9),
  // so her maxSeverity comes out as 9, giving her a red dot

  let filteredEntries = entriesWithCurrentStatus;

  if (selectedPatientId) {
    filteredEntries = filteredEntries.filter((e) => e.patientId === selectedPatientId);
  }

  if (selectedView === "highSeverity") {
    filteredEntries = filteredEntries.filter((e) => e.severity >= SEVERITY_THRESHOLD);
  } else if (selectedView === "needsReview") {
    filteredEntries = filteredEntries.filter((e) => !e.reviewed);
  }

  return (
    <div>
      {reviewError && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {reviewError}
        </p>
      )}
      <FilterChips selectedView={selectedView} onSelectView={setSelectedView} />

      <div className="flex gap-8">
        <PatientSidebar
          patients={patients}
          selectedPatientId={selectedPatientId}
          onSelectPatient={handleSelectPatient}
        />
        <div className="flex-1">
          <PatientEntryList
            entries={filteredEntries}
            onToggleReviewed={handleToggleReviewed}
            pendingEntryIds={pendingEntryIds}
          />
        </div>
      </div>
    </div>
  );
}