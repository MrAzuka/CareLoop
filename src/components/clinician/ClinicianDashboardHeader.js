"use client";

import AccountMenu from "@/components/auth/AccountMenu";
import { useAuth } from "@/context/AuthContext";
import { getClinicianName } from "@/lib/getClinicianName";
import { useEffect, useState } from "react";

export default function ClinicianDashboardHeader() {
  const { user } = useAuth();
  const [clinicianName, setClinicianName] = useState("");
  const [nameLoadError, setNameLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadName() {
      if (!user?.uid) {
        setClinicianName("");
        return;
      }

      try {
        const name = await getClinicianName(user.uid);
        if (active) {
          setClinicianName(name ?? "");
          setNameLoadError(false);
        }
      } catch {
        if (active) {
          setNameLoadError(true);
        }
      }
    }

    loadName();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const nameParts = clinicianName.trim().split(/\s+/).filter(Boolean);
  const doctorName =
    nameParts.length > 1 ? nameParts[nameParts.length - 1] : nameParts[0];

  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="text-2xl font-semibold">Clinician dashboard</h1>
      <div className="flex items-center gap-2.5">
        <p className="text-sm text-slate-600" role={nameLoadError ? "alert" : undefined}>
          {nameLoadError
            ? "Unable to load clinician name."
            : doctorName
              ? `Dr. ${doctorName}`
              : "Dr."}
        </p>
        <AccountMenu displayName={clinicianName} />
      </div>
    </div>
  );
}
