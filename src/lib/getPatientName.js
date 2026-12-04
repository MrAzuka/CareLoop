// Owner: Jon
// Call to obtain the name of the signed in patient user

import { db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export async function getPatientName(patientId) {
  try {
    const snapshot = await getDoc(doc(db, "patients", patientId));

    if (snapshot.exists()) {
      return snapshot.get("name");
    } else {
      console.log("Patient could not be found.");
      return null;
    }
  } catch (error) {
    console.error("Error retrieving patient logs: ", error);
    throw error;
  }
}
