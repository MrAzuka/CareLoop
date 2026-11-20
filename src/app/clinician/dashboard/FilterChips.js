"use client";
// Needs "use client" — responds to clicks, same as the other interactive pieces.

const VIEWS = [
  { key: "all", label: "All" },
  { key: "highSeverity", label: "High Severity" },
  { key: "needsReview", label: "Needs Review" },
];
// one object per chip — key is the internal filter value, label is what's shown

export default function FilterChips({ selectedView, onSelectView }) {
  // selectedView: which chip is currently active
  // onSelectView: function from DashboardClient, called with the clicked chip's key

  return (
    <div className="flex gap-2 mb-6">
      {VIEWS.map((view) => {
        const isActive = view.key === selectedView;
        // true only for the currently active chip, used for styling below

        return (
          <button
            key={view.key}
            onClick={() => onSelectView(view.key)}
            // reports which chip was clicked back up to DashboardClient

            className={`px-4 py-1.5 rounded-full text-sm font-medium ${
              isActive
                ? "bg-teal-700 text-white"                        // active chip style
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"   // inactive chip style
            }`}
          >
            {view.label}
          </button>
        );
      })}
    </div>
  );
}