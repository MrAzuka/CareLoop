"use client";
// Owner: Cody

function getSeverityStyle(score) {
  // Same thresholds and styles as SeverityBadge and TimelineList
  if (score <= 3) {
    return {
      label: "Mild",
      barClass: "bg-green-500",
      textClass: "text-green-700",
    };
  }
  if (score <= 6) {
    return {
      label: "Moderate",
      barClass: "bg-orange-500",
      textClass: "text-orange-600",
    };
  }
  return {
    label: "Severe",
    barClass: "bg-red-500",
    textClass: "text-red-600",
  };
}

export default function SeveritySelector({ value, onChange }) {
  const { label, barClass, textClass } = getSeverityStyle(value);
  const fillPercent = value * 10;

  return (
    <div>
      <label
        htmlFor="severity"
        className="block text-sm font-semibold text-gray-900 mb-2"
      >
        Severity (1-10)
      </label>

      <select
        id="severity"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
          <option key={num} value={num}>
            {num}
          </option>
        ))}
      </select>

      {/* Visual severity bar + label */}
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-gray-200 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${barClass}`}
            style={{ width: `${fillPercent}%` }}
          />
        </div>
        <span className={`text-sm font-semibold ${textClass}`}>{label}</span>
      </div>
    </div>
  );
}
