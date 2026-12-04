import DashboardClient from "./DashboardClient";
import ClinicianDashboardHeader from "@/components/clinician/ClinicianDashboardHeader";
// the client component that owns the filtering state

// updated
import { getClinicianEntries } from "@/lib/getClinicianEntries";

export default async function ClinicianDashboardPage() {
  // "async" works here because this is a Server Component — it can
  // await data directly, no useEffect needed (covered earlier)

  const entries = await getClinicianEntries();
  // waits for the data, on the server, before anything reaches the browser

  return (
    <main className="p-8">
      <ClinicianDashboardHeader />

      <DashboardClient entries={entries} />
      {/* hands the fetched data down; DashboardClient takes over from here —
          rendering sidebar + list and managing the click/filter state */}
    </main>
  );
}