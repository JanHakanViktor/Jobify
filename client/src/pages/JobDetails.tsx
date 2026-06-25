import { Bookmark, ExternalLink, Wand2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { MatchScoreBadge } from "../components/MatchScoreBadge";
import type { Job } from "../types/domain";

export function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((response) => setJob(response.data));
  }, [id]);

  if (!job) return <div>Loading job...</div>;
  const currentJob = job;

  async function generate() {
    const response = await api.post(`/jobs/${currentJob._id}/generate-application`);
    navigate(`/applications/${response.data._id}`);
  }

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">{job.title}</h1>
            <p className="mt-1 text-slate-600">{job.company} · {job.location} · {job.remote}</p>
          </div>
          <MatchScoreBadge score={job.matchScore} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-secondary" onClick={() => api.post(`/jobs/${currentJob._id}/save`)}>
            <Bookmark size={16} />
            Save
          </button>
            <button className="btn-secondary" onClick={() => api.post(`/jobs/${currentJob._id}/ignore`)}>
            <X size={16} />
            Ignore
          </button>
          <button className="btn-primary" onClick={generate}>
            <Wand2 size={16} />
            Generate draft
          </button>
          <a className="btn-secondary" href={job.sourceUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={16} />
            Source
          </a>
        </div>
      </div>
      <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">Description</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{job.description}</p>
        <h2 className="mt-5 text-lg font-bold">Requirements</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {job.requirements.map((requirement) => (
            <span key={requirement} className="rounded bg-slate-100 px-2 py-1 text-sm">
              {requirement}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
