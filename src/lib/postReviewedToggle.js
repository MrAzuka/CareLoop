// Owner: Jon
// Update a symptom log's reviewed status and reviewer.

import { updateDoc, doc } from "firebase/firestore";
import { db } from "./firebase";

export async function postReviewedToggle({
  patientId,
  logId,
  reviewed,
  clinicianId,
}) {
  try {
    const docRef = doc(db, "patients", patientId, "symptomLogs", logId);

    await updateDoc(docRef, {
      reviewed,
      reviewedBy: reviewed ? clinicianId : "",
    });

  } catch (error) {
    console.error("Error updating symptom log review status:", error);
    throw error;
  }
}
