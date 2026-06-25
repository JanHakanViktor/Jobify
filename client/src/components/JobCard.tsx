import { Bookmark, ExternalLink, Wand2, X } from "lucide-react";
import { Link } from "react-router-dom";
import type { Job } from "../types/domain";
import { MatchScoreBadge } from "./MatchScoreBadge";

export function JobCard({
  job,
  onSave,
  onIgnore,
  onGenerate
}: {
  job: Job;
  onSave: (job: Job) => void;
  onIgnore: (job: Job) => void;
  onGenerate: (job: Job) => void;
}) {
  return (
    <article className="rounded border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link to={`/jobs/${job._id}`} className="text-lg font-bold hover:text-pine">
            {job.title}
          </Link>
          <div className="mt-1 text-sm text-slate-600">
            {job.company} · {job.location} · {job.remote}
          </div>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
            <span className="rounded bg-slate-100 px-2 py-1">{job.sourceType}</span>
            <span className="rounded bg-slate-100 px-2 py-1">{job.source}</span>
            {job.salaryRange && <span className="rounded bg-slate-100 px-2 py-1">{job.salaryRange}</span>}
          </div>
        </div>
        <MatchScoreBadge score={job.matchScore} />
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-700">{job.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-secondary" title="Save job" onClick={() => onSave(job)}>
          <Bookmark size={16} />
          Save
        </button>
        <button className="btn-secondary" title="Ignore job" onClick={() => onIgnore(job)}>
          <X size={16} />
          Ignore
        </button>
        <button className="btn-primary" title="Generate editable draft" onClick={() => onGenerate(job)}>
          <Wand2 size={16} />
          Draft
        </button>
        <a className="btn-secondary" title="Open source" href={job.sourceUrl} target="_blank" rel="noreferrer">
          <ExternalLink size={16} />
          Source
        </a>
      </div>
    </article>
  );
}
