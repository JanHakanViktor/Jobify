import { Link2, RefreshCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { JobCard } from "../components/JobCard";
import { JobFilters } from "../components/JobFilters";
import type { Job } from "../types/domain";

export function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [highMatchOnly, setHighMatchOnly] = useState(false);
  const [message, setMessage] = useState("");
  const [captureOpen, setCaptureOpen] = useState(false);
  const [capture, setCapture] = useState({
    sourceUrl: "",
    title: "",
    company: "",
    location: "",
    description: "",
    applicationInstructions: ""
  });
  const navigate = useNavigate();

  async function load() {
    const response = await api.get("/jobs");
    setJobs(response.data);
  }

  useEffect(() => {
    load();
  }, []);

  const visibleJobs = useMemo(
    () => jobs.filter((job) => !highMatchOnly || job.matchScore >= 75),
    [jobs, highMatchOnly]
  );

  async function runFallbackDiscovery() {
    setMessage("Running fallback discovery...");
    const response = await api.post("/jobs/import");
    setMessage(`${response.data.created} new jobs discovered, ${response.data.deduped} duplicates ignored.`);
    await load();
  }

  async function generate(job: Job) {
    const response = await api.post(`/jobs/${job._id}/generate-application`);
    navigate(`/applications/${response.data._id}`);
  }

  async function captureExternalJob() {
    setMessage("Capturing external job...");
    await api.post("/jobs/capture-external", capture);
    setCapture({
      sourceUrl: "",
      title: "",
      company: "",
      location: "",
      description: "",
      applicationInstructions: ""
    });
    setCaptureOpen(false);
    setMessage("External job recreated in Jobipply. You can now draft and review it here.");
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Discovered Jobs</h1>
          <p className="mt-1 text-sm text-slate-600">
            Jobs arrive automatically from enabled source adapters. Manual discovery is a fallback/admin action.
          </p>
        </div>
        <button className="btn-secondary" title="Run fallback discovery" onClick={runFallbackDiscovery}>
          <RefreshCcw size={16} />
          Run fallback discovery
        </button>
      </div>
      <section className="rounded border border-slate-200 bg-white p-4">
        <button
          className="flex w-full items-center justify-between text-left text-sm font-bold"
          onClick={() => setCaptureOpen((value) => !value)}
          type="button"
        >
          <span className="inline-flex items-center gap-2">
            <Link2 size={16} />
            Recreate a LinkedIn, Indeed, or external job
          </span>
          <span className="text-slate-500">{captureOpen ? "Close" : "Open"}</span>
        </button>
        {captureOpen && (
          <div className="mt-4 grid gap-3">
            <div className="grid gap-3 md:grid-cols-2">
              <CaptureInput
                label="Job URL"
                value={capture.sourceUrl}
                onChange={(value) => setCapture((current) => ({ ...current, sourceUrl: value }))}
              />
              <CaptureInput
                label="Title"
                value={capture.title}
                onChange={(value) => setCapture((current) => ({ ...current, title: value }))}
              />
              <CaptureInput
                label="Company"
                value={capture.company}
                onChange={(value) => setCapture((current) => ({ ...current, company: value }))}
              />
              <CaptureInput
                label="Location"
                value={capture.location}
                onChange={(value) => setCapture((current) => ({ ...current, location: value }))}
              />
            </div>
            <CaptureTextArea
              label="Pasted job description"
              value={capture.description}
              onChange={(value) => setCapture((current) => ({ ...current, description: value }))}
            />
            <CaptureTextArea
              label="Pasted application instructions"
              value={capture.applicationInstructions}
              onChange={(value) => setCapture((current) => ({ ...current, applicationInstructions: value }))}
            />
            <div className="flex justify-end">
              <button className="btn-primary" type="button" onClick={captureExternalJob}>
                <Link2 size={16} />
                Recreate job
              </button>
            </div>
          </div>
        )}
      </section>
      <JobFilters highMatchOnly={highMatchOnly} setHighMatchOnly={setHighMatchOnly} />
      {message && <div className="rounded border border-slate-200 bg-white p-3 text-sm text-slate-600">{message}</div>}
      <div className="grid gap-3">
        {visibleJobs.map((job) => (
          <JobCard
            key={job._id}
            job={job}
            onSave={async () => {
              await api.post(`/jobs/${job._id}/save`);
              await load();
            }}
            onIgnore={async () => {
              await api.post(`/jobs/${job._id}/ignore`);
              await load();
            }}
            onGenerate={generate}
          />
        ))}
      </div>
    </div>
  );
}

function CaptureInput({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      <input className="input" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function CaptureTextArea({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      <textarea
        className="min-h-28 rounded border border-slate-300 p-3 font-normal leading-6 outline-none focus:border-pine"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
