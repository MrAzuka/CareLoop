"use client";
// Owner: Cody

import PatientHeader from "@/components/patient/PatientHeader";
import SymptomForm from "@/components/patient/SymptomForm";
import { useAuth } from "@/context/AuthContext";

export default function PatientLogForm() {
  const { profile, patientId } = useAuth();
  const patientName = profile?.name || null;

  return (
    <main className="min-h-screen bg-gray-50">
      <PatientHeader patientName={patientName} />

      <div className="max-w-2xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900">
          How are you feeling today?
        </h1>

        <SymptomForm patientId={patientId} patientName={patientName} />
      </div>
    </main>
  );
}
