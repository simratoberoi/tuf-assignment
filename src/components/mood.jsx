import "./mood.css";

function MoodDot({ level, score }) {
  const label =
    level === "green"
      ? "Low note intensity"
      : level === "amber"
        ? "Medium note intensity"
        : level === "red"
          ? "High note intensity"
          : "No notes for this day";

  return (
    <span
      className={`mood-dot mood-dot--${level}`}
      title={`${label} (score: ${score})`}
      aria-hidden="true"
    />
  );
}

export default MoodDot;
