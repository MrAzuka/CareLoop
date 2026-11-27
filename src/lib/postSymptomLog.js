//Owner: Jon
//Single entry point for components to call to post symptomLog to db
import { addDoc, collection } from "firebase/firestore";
import { db } from "./firebase";

export async function postSymptomLog({ entry }) {
  try {
    const docRef = await addDoc(collection(db, "symptomLogs"), {
      patientId: entry.patientId,
      patientName: entry.patientName,
      symptoms: entry.symptoms,
      severity: entry.severity,
      duration: entry.duration,
      comment: entry.comment,
      createdAt: entry.createdAt,
      reviewed: entry.reviewed,
      reviewedBy: entry.reviewedBy,
    });
    console.log("Document written with ID: ", docRef.id);
  } catch (e) {
    console.error("Error adding document: ", e);
  }
}
