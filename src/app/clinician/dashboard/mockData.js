// mockData.js
// Stand-in for real Firestore data while Firebase isn't wired up yet.
// Shape matches the `symptomLogs` collection schema ,
// so swapping this for a real Firestore query later won't require touching
// any component that calls getClinicianEntries().

export const MOCK_ENTRIES = [
  {
    id: "1",                              // stand-in for Firestore doc id
    patientId: "patient_001",             // links to a `users` doc (uid)
    patientName: "Sarah Chen",            // for display only — real `users.name`, not stored on the log itself
    symptoms: ["Headache", "Fatigue"],    // array<string> — matches the symptom checklist
    severity: 7,                          // number 1–10, drives SeverityBadge color
    duration: "2 days",                   // string, free text from the patient form
    comment: "Worse in the afternoon, some light sensitivity.", // optional notes
    createdAt: "2026-11-09T14:30:00Z",    // timestamp — ISO string here, real Firestore gives a Timestamp object
    reviewed: false,                      // toggled by ReviewButton
    reviewedBy: null,                     // set to a clinician id once reviewed
  },
  {
    id: "2",
    patientId: "patient_002",
    patientName: "Marcus Lee",
    symptoms: ["Sore throat"],
    severity: 3,
    duration: "1 day",
    comment: "",                          // empty string = no comment given, still valid
    createdAt: "2026-11-10T09:15:00Z",
    reviewed: true,                       // already reviewed — test case for ReviewButton's "done" state
    reviewedBy: "clinician_vincent",
  },
  {
    id: "3",
    patientId: "patient_001",              // same patient as entry 1 — test case for PatientSidebar grouping/filtering
    patientName: "Sarah Chen",
    symptoms: ["Nausea", "Dizziness"],
    severity: 9,                           // high severity — test case for red SeverityBadge + "Needs Review" filter
    duration: "6 hours",
    comment: "Started after lunch, hasn't let up.",
    createdAt: "2026-11-11T11:00:00Z",
    reviewed: false,
    reviewedBy: null,
  },
  {
    id: "4",
    patientId: "patient_003",
    patientName: "Priya Nair",
    symptoms: ["Cough", "Fever"],
    severity: 5,
    duration: "3 days",
    comment: "Low-grade fever, cough is dry.",
    createdAt: "2026-11-08T16:45:00Z",
    reviewed: false,
    reviewedBy: null,
  },
];