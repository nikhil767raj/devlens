interface Props {
  score: number | null;
}

export function ComplexityBadge({ score }: Props) {
  if (score === null) return null;

  const level = score <= 3 ? "low" : score <= 6 ? "medium" : "high";
  const colorClass =
    level === "low"
      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
      : level === "medium"
      ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
      : "bg-red-500/15 text-red-400 border-red-500/30";
  const label = level === "low" ? "Low" : level === "medium" ? "Medium" : "High";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}
    >
      <span className="font-mono font-bold">{score}/10</span>
      <span>{label} Complexity</span>
    </span>
  );
}
