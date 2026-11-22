// src/lib/getClinicianEntries.js
// Single entry point every component calls to get dashboard data.
// Today: reads MOCK_ENTRIES and normalizes timestamps.
// Later: rewrite the body to query Firestore's `symptomLogs` collection instead —
// callers never need to change, since the shape of what's returned stays the same.

// src/lib/getClinicianEntries.js
import { MOCK_ENTRIES } from "@/app/clinician/dashboard/mockData";

// Converts createdAt into a plain JS Date whether it arrives as today's
// ISO string or (once Firestore is wired) a Timestamp object with .toDate().
function normalizeEntry(entry) {
  return {
    ...entry,
    createdAt: entry.createdAt?.toDate
      ? entry.createdAt.toDate()
      : new Date(entry.createdAt),
  };
}

export async function getClinicianEntries() {
  return MOCK_ENTRIES.map(normalizeEntry);
}