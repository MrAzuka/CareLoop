// Owner: David
// Only logged-in patients can see anything under /patient
import RequireRole from "@/components/auth/RequireRole";

export default function PatientLayout({ children }) {
    return <RequireRole role="patient">{children}</RequireRole>;
}