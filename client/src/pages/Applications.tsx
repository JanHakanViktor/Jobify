import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { StatusBadge } from "../components/StatusBadge";
import type { Application } from "../types/domain";

export function Applications() {
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    api.get("/applications").then((response) => setApplications(response.data));
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Applications</h1>
        <p className="mt-1 text-sm text-slate-600">Draft, edit, review, and approve readiness without auto-submitting.</p>
      </div>
      <div className="grid gap-3">
        {applications.map((application) => (
          <Link
            key={application._id}
            to={`/applications/${application._id}`}
            className="rounded border border-slate-200 bg-white p-4 shadow-sm hover:bg-fog"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold">{application.job.title}</h2>
                <p className="text-sm text-slate-600">{application.job.company} · {application.job.location}</p>
              </div>
              <StatusBadge status={application.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
