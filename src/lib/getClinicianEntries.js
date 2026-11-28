// Owner: Jon
// Call to obtain all symptomLogs for all patients

import { db } from "./firebase";
import { getDocs, collectionGroup } from "firebase/firestore";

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
  const logsGroupQuery = collectionGroup(db, "symptomLogs");
  const snapshot = await getDocs(logsGroupQuery);

  return snapshot.docs.map((docSnapshot) => {
    const entry = docSnapshot.data();
    return normalizeEntry({
      ...entry,
      id: docSnapshot.id,
    });
  });
}
