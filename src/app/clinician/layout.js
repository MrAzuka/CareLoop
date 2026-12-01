// Owner: David
// Only logged-in clinicians can see anything under /clinician
import RequireRole from "@/components/auth/RequireRole";

export default function ClinicianLayout({ children }) {
    return <RequireRole role="clinician">{children}</RequireRole>;
}