// Owner: Jon
// Call to post symptomLog to db
// entry should have the format:
// patientName: string,
// symptoms: string[],
// severity: int,
// duration: string,
// comment: string,
// createdAt: Date,
// reviewed: boolean,
// reviewedBy: string

import { addDoc, collection } from "firebase/firestore";
import { db } from "./firebase";

export async function postSymptomLog({ patientId, entry }) {
  try {
    const docRef = await addDoc(
      collection(db, "patients", patientId, "symptomLogs"),
      {
        patientId: patientId,
        patientName: entry.patientName,
        symptoms: entry.symptoms,
        severity: entry.severity,
        duration: entry.duration,
        comment: entry.comment,
        createdAt: entry.createdAt,
        reviewed: entry.reviewed,
        reviewedBy: entry.reviewedBy,
      },
    );
    console.log("Document written with ID: ", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding document: ", error);
    throw error;
  }
}
