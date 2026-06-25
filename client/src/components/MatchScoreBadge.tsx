import clsx from "clsx";

export function MatchScoreBadge({ score }: { score: number }) {
  return (
    <span
      className={clsx(
        "inline-flex min-w-16 items-center justify-center rounded px-2 py-1 text-xs font-bold",
        score >= 80 && "bg-pine text-white",
        score >= 60 && score < 80 && "bg-skyglass text-ink",
        score < 60 && "bg-slate-100 text-slate-600"
      )}
    >
      {score}% match
    </span>
  );
}
