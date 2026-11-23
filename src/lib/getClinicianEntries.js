//Owner: Jon
// Single entry point every component calls to get dashboard data.

import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";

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
  const snapshot = await getDocs(collection(db, "symptomLogs"));

  return snapshot.docs.map((docSnapshot) => {
    const entry = docSnapshot.data();
    return normalizeEntry({
      ...entry,
      id: docSnapshot.id,
    });
  });
}
