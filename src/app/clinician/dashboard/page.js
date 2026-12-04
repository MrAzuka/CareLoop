import { Suspense } from "react";
import DashboardClient from "./DashboardClient";
import ClinicianDashboardHeader from "@/components/clinician/ClinicianDashboardHeader";
import { connection } from "next/server";
// the client component that owns the filtering state

// updated
import { getClinicianEntries } from "@/lib/getClinicianEntries";
import RequireRole from "@/components/auth/RequireRole";

async function ClinicianDashboardContent() {
  // "async" works here because this is a Server Component — it can
  // await data directly, no useEffect needed (covered earlier)

  await connection();
  const entries = await getClinicianEntries();
  // waits for the data, on the server, before anything reaches the browser

  return (
    <RequireRole role="clinician">
      <main className="p-8">
        <ClinicianDashboardHeader />

        <DashboardClient entries={entries} />
        {/* hands the fetched data down; DashboardClient takes over from here —
            rendering sidebar + list and managing the click/filter state */}
      </main>
    </RequireRole>
  );
}

export default function ClinicianDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          <p className="text-sm text-gray-500" role="status">
            Loading...
          </p>
        </main>
      }
    >
      <ClinicianDashboardContent />
    </Suspense>
  );
}