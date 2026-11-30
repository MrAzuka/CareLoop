// Owner: Wallace
import EntryCard from "./EntryCard";

function getDotColor(severity) {
  // Same thresholds as SeverityBadge and PatientSidebar
  if (severity <= 3) return "bg-green-500";
  if (severity <= 6) return "bg-orange-500";
  return "bg-red-500";
}

export default function TimelineList({ entries }) {
  if (!entries || entries.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
        No symptom entries logged yet.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {entries.map((entry, index) => {
        const isLast = index === entries.length - 1;

        return (
          <li key={entry.id} className="relative flex gap-4">
            {/* Timeline dot and vertical connecting line */}
            <div className="flex flex-col items-center pt-2">
              <span
                className={`w-3 h-3 rounded-full shrink-0 ${getDotColor(
                  entry.severity
                )}`}
              />
              {!isLast && (
                <span className="w-0.5 flex-1 bg-gray-200 mt-1 -mb-4" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <EntryCard entry={entry} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
