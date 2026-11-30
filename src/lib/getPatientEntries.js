// Owner: Jon
// Call to obtain all symptomLogs for one patient using patientId

import { db } from "./firebase";
import { getDocs, collection } from "firebase/firestore";

export async function getPatientEntries(patientId) {
  try {
    const snapshot = await getDocs(
      collection(db, "patients", patientId, "symptomLogs"),
    );

    const logList = snapshot.docs.map((log) => ({
      id: log.id,
      ...log.data(),
    }));
    return logList;
  } catch (error) {
    console.error("Error retrieving patient logs: ", error);
    throw error;
  }
}
