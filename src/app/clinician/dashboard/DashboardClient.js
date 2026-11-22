"use client";

import { useState } from "react";
import PatientSidebar from "@/components/clinician/PatientSidebar";
import PatientEntryList from "@/components/clinician/PatientEntryList";
import FilterChips from "./FilterChips";

const SEVERITY_THRESHOLD = 7;

export default function DashboardClient({ entries }) {
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedView, setSelectedView] = useState("all");

  const [reviewedMap, setReviewedMap] = useState(() =>
    Object.fromEntries(entries.map((e) => [e.id, e.reviewed]))
  );

  function handleSelectPatient(patientId) {
    setSelectedPatientId((prev) => (prev === patientId ? null : patientId));
  }

  function handleToggleReviewed(entryId) {
    setReviewedMap((prev) => ({ ...prev, [entryId]: !prev[entryId] }));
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
          />
        </div>
      </div>
    </div>
  );
}