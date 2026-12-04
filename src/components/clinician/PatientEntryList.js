import SeverityBadge from "./SeverityBadge";
import ReviewButton from "./ReviewButton";

const SEVERITY_THRESHOLD = 7;

function getInitials(name) {
  return name.split(" ").map((part) => part[0]).join("").toUpperCase();
}

function formatTimestamp(isoString) {
  // turns a raw ISO timestamp into "Today, 7:42 AM" / "Yesterday, 9:30 PM" / "Nov 8, 4:45 PM"
  const date = new Date(isoString);
  const now = new Date();

  const isToday = date.toDateString() === now.toDateString();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  if (isToday) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;

  const dateLabel = date.toLocaleDateString([], { month: "short", day: "numeric" });
  return `${dateLabel}, ${time}`;
}

export default function PatientEntryList({
  entries,
  onToggleReviewed,
  pendingEntryIds,
}) {
  if (!entries || entries.length === 0) {
    return <p className="text-sm text-gray-500">No symptom logs yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {entries.map((entry) => {
        const isSevere = entry.severity >= SEVERITY_THRESHOLD;

        return (
          <li
            key={entry.id}
            className={`rounded-xl border p-4 flex items-start justify-between gap-4 ${
              isSevere ? "bg-red-50 border-red-100" : "bg-white border-gray-100 shadow-sm"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-sm font-semibold shrink-0">
                {getInitials(entry.patientName)}
              </div>

              <div>
                <p className="font-medium">{entry.patientName}</p>
                <p className="text-sm text-gray-600">
                  {entry.symptoms.join(", ")} · {entry.duration}
                </p>
                {entry.comment && (
                  <p className="text-sm text-gray-500 mt-1">{entry.comment}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <span className="text-xs text-gray-400">
                {formatTimestamp(entry.createdAt)}
                {/* when this entry was actually submitted */}
              </span>
              <SeverityBadge severity={entry.severity} />
              <ReviewButton
                reviewed={entry.reviewed}
                disabled={pendingEntryIds.has(entry.id)}
                onToggle={() => onToggleReviewed(entry)}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}