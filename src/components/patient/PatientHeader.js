"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getPatientName } from "@/lib/getPatientName";
import { useState, useEffect } from "react";
import AccountMenu from "@/components/auth/AccountMenu";

export default function PatientHeader() {
  const { user } = useAuth();
  const [patientName, setPatientName] = useState("");

  useEffect(() => {
    async function loadName() {
      if (!user?.uid) return;
      const name = await getPatientName(user.uid);
      setPatientName(name ?? "");
    }
    loadName();
  }, [user?.uid]);

  const pathname = usePathname();
  const nameSplit = patientName ? patientName.split(" ") : null;

  const getLinkClass = (href) => {
    const isActive = pathname?.startsWith(href);
    return isActive
      ? "flex-1 border-b-2 border-teal-700 px-4 py-3 text-center text-sm font-semibold text-teal-700"
      : "flex-1 border-b-2 border-transparent px-4 py-3 text-center text-sm font-medium text-slate-500 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";
  };

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2">
            <img
              src="/images/CareLoopLogo.png"
              alt="CareLoop Logo"
              className="h-6 w-7 object-contain"
            />
            <span className="text-lg font-bold text-slate-900">CareLoop</span>
          </div>
          <div className="flex items-center gap-2.5">
            <p className="text-sm text-slate-500">
              {nameSplit ? `Hi ${nameSplit[0]}` : "Hi, Patient"}
            </p>
            <AccountMenu displayName={patientName} />
          </div>
        </div>
        <div className="flex items-center border-t border-slate-100">
          <Link href="/patient/log" className={getLinkClass("/patient/log")}>
            Log Symptoms
          </Link>
          <Link
            href="/patient/history"
            className={getLinkClass("/patient/history")}
          >
            My History
          </Link>
        </div>
      </div>
    </header>
  );
}
