export default function SeverityBadge({ severity }) {
  // one function decides both the color classes AND the text label,
  // so the two can never fall out of sync with each other

  const getStyle = (score) => {
    if (score <= 3) {
      return { classes: "bg-green-100 text-green-800", label: "Mild" };
    }
    if (score <= 6) {
      return { classes: "bg-orange-100 text-orange-800", label: "Moderate" };
    }
    return { classes: "bg-red-100 text-red-800", label: "Severe" };
  };

  const { classes, label } = getStyle(severity);
  // destructure both values out in one call, rather than computing color
  // and label separately and risking them drifting apart later

  return (
    <span className={`px-2 py-1 rounded-full text-sm font-semibold ${classes}`}>
      {label} · {severity}/10
      {/* shows both the plain-language label and the raw number together */}
    </span>
  );
}