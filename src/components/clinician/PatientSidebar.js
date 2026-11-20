"use client";
// Needs "use client" too — it responds to clicks, same reason as ReviewButton.

function getDotColor(severity) {
  // same thresholds as SeverityBadge, so the sidebar dot always agrees
  // with what the badge shows in the list below it
  if (severity <= 3) return "bg-green-500";
  if (severity <= 6) return "bg-orange-500";
  return "bg-red-500";
}

export default function PatientSidebar({ patients, selectedPatientId, onSelectPatient }) {
  return (
    <aside className="w-48 shrink-0">
      <h2 className="text-sm font-semibold text-gray-500 mb-2">Patients</h2>
      <ul className="space-y-1">
        {patients.map((patient) => {
          const isSelected = patient.patientId === selectedPatientId;

          return (
            <li key={patient.patientId}>
              <button
                onClick={() => onSelectPatient(patient.patientId)}
                className={`w-full flex items-center gap-2 text-left px-2 py-1 rounded text-sm ${
                  isSelected
                    ? "bg-blue-100 text-blue-800 font-medium"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${getDotColor(patient.maxSeverity)}`}
                  // small colored dot reflecting this patient's worst severity
                />
                {patient.patientName}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}