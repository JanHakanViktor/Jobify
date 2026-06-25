import { AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { MatchScoreBadge } from "../components/MatchScoreBadge";
import { StatusBadge } from "../components/StatusBadge";
import type { Application, ApplicationEvent, Job } from "../types/domain";

interface DashboardData {
  newlyDiscoveredJobs: Job[];
  highMatchJobs: Job[];
  applicationsNeedingReview: Application[];
  applications: Application[];
  recentEvents: ApplicationEvent[];
  counts: {
    jobs: number;
    highMatchJobs: number;
    applications: number;
    needsReview: number;
  };
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get("/dashboard").then((response) => setData(response.data));
  }, []);

  if (!data) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Jobipply discovers jobs on a schedule. Your work starts when a match needs judgment.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={<Sparkles size={18} />} label="Discovered jobs" value={data.counts.jobs} />
        <Metric icon={<CheckCircle2 size={18} />} label="High-match jobs" value={data.counts.highMatchJobs} />
        <Metric icon={<AlertCircle size={18} />} label="Needs review" value={data.counts.needsReview} />
        <Metric icon={<CheckCircle2 size={18} />} label="Applications" value={data.counts.applications} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Newly Discovered Jobs">
          {data.newlyDiscoveredJobs.map((job) => (
            <JobRow key={job._id} job={job} />
          ))}
        </Panel>
        <Panel title="High-Match Jobs">
          {data.highMatchJobs.map((job) => (
            <JobRow key={job._id} job={job} />
          ))}
        </Panel>
        <Panel title="Applications Needing Review">
          {data.applicationsNeedingReview.length === 0 && <Empty text="No applications are waiting for review." />}
          {data.applicationsNeedingReview.map((application) => (
            <Link
              key={application._id}
              className="flex items-center justify-between rounded border border-slate-200 p-3 hover:bg-fog"
              to={`/applications/${application._id}`}
            >
              <div>
                <div className="font-semibold">{application.job.title}</div>
                <div className="text-sm text-slate-500">{application.job.company}</div>
              </div>
              <StatusBadge status={application.status} />
            </Link>
          ))}
        </Panel>
        <Panel title="Recent Status Changes">
          {data.recentEvents.length === 0 && <Empty text="No recent events yet." />}
          {data.recentEvents.map((event) => (
            <div key={event._id} className="rounded border border-slate-200 p-3">
              <div className="font-semibold">{event.message}</div>
              <div className="text-xs text-slate-500">{new Date(event.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-slate-500">{icon}</div>
      <div className="mt-3 text-2xl font-bold">{value}</div>
      <div className="text-sm text-slate-600">{label}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

function JobRow({ job }: { job: Job }) {
  return (
    <Link className="flex items-center justify-between rounded border border-slate-200 p-3 hover:bg-fog" to={`/jobs/${job._id}`}>
      <div>
        <div className="font-semibold">{job.title}</div>
        <div className="text-sm text-slate-500">{job.company} · {job.location}</div>
      </div>
      <MatchScoreBadge score={job.matchScore} />
    </Link>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-slate-500">{text}</p>;
}
