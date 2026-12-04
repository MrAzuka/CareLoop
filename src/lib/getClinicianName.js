// Owner: Jon
// Call to obtain the name of the signed in clinician user

import { db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export async function getClinicianName(userId) {
  try {
    const snapshot = await getDoc(doc(db, "users", userId));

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
