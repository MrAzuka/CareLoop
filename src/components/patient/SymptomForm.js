"use client";
// Owner: Cody

import { useState } from "react";
import Link from "next/link";
import SeveritySelector from "./SeveritySelector";
import { postSymptomLog } from "@/lib/postSymptomLog";

// Default symptoms provided for patient to select from. The option to add others
// is also available.
const DEFAULT_SYMPTOMS = [
  "Fever",
  "Cough",
  "Headache",
  "Fatigue",
  "Nausea",
  "Swelling",
  "Pain",
  "Confusion",
  "Chills",
  "Dizziness",
];

export default function SymptomForm({ patientId, patientName }) {
  const [symptomOptions, setSymptomOptions] = useState(DEFAULT_SYMPTOMS);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherSymptom, setOtherSymptom] = useState("");

  const [severity, setSeverity] = useState(5);
  const [duration, setDuration] = useState("");
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  //Adds a symptom to the selectedSymptoms array
  //or removes it if it is already there. 
  function toggleSymptom(symptom) {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((item) => item !== symptom)
        : [...prev, symptom],
    );
  }

  // Adds a new symptom to the list of options and selects it.
  function handleAddOther() {

    // Prevents the addition of empty strings
    const trimmed = otherSymptom.trim();
    if (!trimmed) return;

    // Case insensitive search through existing symptoms
    const existingSymptom = symptomOptions.find(
      (symptom) => symptom.toLowerCase() === trimmed.toLowerCase(),
    );

    // If no symptom matches, capitalize and add the new symptom
    const symptomToAdd =
      existingSymptom ?? trimmed[0].toUpperCase() + trimmed.slice(1);
    if (!existingSymptom) {
      setSymptomOptions((prev) => [...prev, symptomToAdd]);
    }

    // Selects the new symptom and adds it to the selectedSymptoms array
    if (!selectedSymptoms.includes(symptomToAdd)) {
      setSelectedSymptoms((prev) => [...prev, symptomToAdd]);
    }

    // resets the input field and hides it until the user clicks "Add other" again
    setOtherSymptom("");
    setShowOtherInput(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitted(false);

    // makes sure there is at least one symptom selected before submitting
    if (selectedSymptoms.length === 0) {
      setErrorMessage("Please select at least one symptom.");
      return;
    }

    setSubmitting(true);

    try {
      await postSymptomLog({
        patientId,
        entry: {
          patientName: patientName || "Patient",
          symptoms: selectedSymptoms,
          severity,
          duration: duration.trim(),
          comment: comment.trim(),
          createdAt: new Date(),
          reviewed: false,
          reviewedBy: "",
        },
      });

      // Reset form after successful submission
      setSelectedSymptoms([]);
      setSeverity(5);
      setDuration("");
      setComment("");
      setSubmitted(true);
    } catch (error) {
      console.error("Failed to submit symptom log:", error);
      setErrorMessage("Could not submit your entry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // Sorts the symptom options alphabetically
  const sortedSymptomOptions = [...symptomOptions].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" }),
  );

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
      {/* Symptoms checklist pills */}
      <div>
        <p className="text-sm font-semibold text-gray-900 mb-3">Symptoms</p>
        <div className="flex flex-wrap gap-2.5">
          {sortedSymptomOptions.map((symptom) => {
            const isSelected = selectedSymptoms.includes(symptom);
            return (
              <button
                key={symptom}
                type="button"
                onClick={() => toggleSymptom(symptom)}
                className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
                  isSelected
                    ? "bg-teal-50 border-teal-700 text-teal-800 font-semibold"
                    : "bg-white border-gray-200 text-gray-800 hover:border-teal-600"
                }`}
              >
                {symptom}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowOtherInput((prev) => !prev)}
            className="px-4 py-2 rounded-full border border-dashed border-gray-300 bg-white text-sm text-gray-500 hover:border-teal-600 hover:text-teal-700 transition-colors"
          >
            + Add other
          </button>
        </div>

        {showOtherInput && (
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={otherSymptom}
              onChange={(e) => setOtherSymptom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddOther();
                }
              }}
              placeholder="Type another symptom..."
              className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <button
              type="button"
              onClick={handleAddOther}
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Add
            </button>
          </div>
        )}
      </div>

      {/* Severity dropdown + visual bar */}
      <SeveritySelector value={severity} onChange={setSeverity} />

      {/* Duration input */}
      <div>
        <label
          htmlFor="duration"
          className="block text-sm font-semibold text-gray-900 mb-2"
        >
          How long has this lasted?
        </label>
        <input
          id="duration"
          type="text"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder="e.g. 5 hours"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
      </div>

      {/* Optional comments */}
      <div>
        <label
          htmlFor="comment"
          className="block text-sm font-semibold text-gray-900 mb-2"
        >
          Comments <span className="font-normal text-gray-400">(optional)</span>
        </label>
        <textarea
          id="comment"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Anything else you'd like your care team to know? (e.g. medication taken, what helped)"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      {submitted && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-3.5 text-sm text-teal-800 flex items-center justify-between gap-2">
          <span>Symptom entry saved!</span>
          <Link
            href="/patient/history"
            className="font-semibold underline hover:text-teal-900"
          >
            View My History →
          </Link>
        </div>
      )}

      {/* Submit button */}
      <div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-teal-700 py-3.5 text-base font-semibold text-white hover:bg-teal-800 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {submitting ? "Submitting..." : "Submit Entry"}
        </button>
        <p className="mt-3 text-center text-xs text-gray-500">
          Your care team will see this entry and follow up if needed.
        </p>
      </div>
    </form>
  );
}
