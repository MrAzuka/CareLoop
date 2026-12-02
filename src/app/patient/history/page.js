// Owner: Wallace
import PatientHistoryClient from "./PatientHistoryClient";

// Opt out of Next.js 16 instant-navigation validation because PatientLayout's
// <RequireRole> waits for client-side Firebase Auth before rendering children.
export const instant = false;

export default function PatientHistoryPage() {
  return <PatientHistoryClient />;
}
