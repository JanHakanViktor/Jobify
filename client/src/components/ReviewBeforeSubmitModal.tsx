import { Check, X } from "lucide-react";
import type { ApplicationReview } from "../types/domain";

export function ReviewBeforeSubmitModal({
  review,
  coverLetter,
  setCoverLetter,
  onClose,
  onSave,
  onApprove,
  onReject
}: {
  review: ApplicationReview;
  coverLetter: string;
  setCoverLetter: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 bg-ink/30 p-4">
      <div className="mx-auto max-h-[92vh] max-w-4xl overflow-y-auto rounded bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Review before submit readiness</h2>
            <p className="mt-1 text-sm text-slate-600">
              Approval only marks this application ready for you to submit manually.
            </p>
          </div>
          <button className="icon-btn" title="Close review" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
          <textarea
            className="min-h-96 rounded border border-slate-300 p-3 text-sm leading-6 outline-none focus:border-pine"
            value={coverLetter}
            onChange={(event) => setCoverLetter(event.target.value)}
          />
          <div className="rounded border border-slate-200 bg-fog p-3 text-sm">
            <div className="font-semibold">{review.jobSnapshot.title}</div>
            <div className="text-slate-600">{review.jobSnapshot.company}</div>
            <div className="mt-4 space-y-2 text-slate-700">
              <div>Manual edit allowed: yes</div>
              <div>Auto-submit: disabled</div>
              <div>Unverified claims: blocked by profile guardrails</div>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button className="btn-secondary" onClick={onSave}>
            Save edits
          </button>
          <button className="btn-secondary" onClick={onReject}>
            <X size={16} />
            Reject
          </button>
          <button className="btn-primary" onClick={onApprove}>
            <Check size={16} />
            Approve ready
          </button>
        </div>
      </div>
    </div>
  );
}
