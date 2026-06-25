import clsx from "clsx";
import type { ApplicationStatus } from "../types/domain";

const styles: Record<ApplicationStatus, string> = {
  new: "bg-slate-100 text-slate-700",
  saved: "bg-skyglass text-ink",
  drafted: "bg-amber-100 text-amber-800",
  pending_review: "bg-coral/15 text-coral",
  approved: "bg-emerald-100 text-emerald-800",
  ready_to_submit: "bg-pine text-white",
  applied: "bg-blue-100 text-blue-800",
  confirmation_received: "bg-indigo-100 text-indigo-800",
  interview: "bg-purple-100 text-purple-800",
  assessment: "bg-orange-100 text-orange-800",
  rejected: "bg-red-100 text-red-800",
  offer: "bg-emerald-200 text-emerald-900",
  ignored: "bg-stone-100 text-stone-700"
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={clsx("inline-flex rounded px-2 py-1 text-xs font-semibold", styles[status])}>
      {status.replace(/_/g, " ")}
    </span>
  );
}
