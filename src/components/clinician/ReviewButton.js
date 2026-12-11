"use client";
// Still needs "use client" — it's a button. But it no longer owns its own
// state — DashboardClient does now, so the "Needs Review" chip can see it.

export default function ReviewButton({ reviewed, onToggle, disabled = false }) {
  // reviewed: the CURRENT reviewed state, handed down from DashboardClient
  // onToggle: function to call when clicked — DashboardClient decides what happens

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      // just reports the click upward — doesn't decide anything itself anymore

      className={`px-3 py-1 rounded-md text-sm font-medium border ${
        reviewed
          ? "bg-green-50 text-green-700 border-green-300" // styled "done" look
          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50" // default look
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {disabled
        ? "Saving..."
        : reviewed
          ? "✓ Reviewed"
          : "Mark as Reviewed"}
      {/* label flips based on the reviewed prop, not any local state */}
    </button>
  );
}