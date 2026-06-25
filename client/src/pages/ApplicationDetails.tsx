import { Save, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { ApplicationTimeline } from "../components/ApplicationTimeline";
import { CoverLetterEditor } from "../components/CoverLetterEditor";
import { ReviewBeforeSubmitModal } from "../components/ReviewBeforeSubmitModal";
import { StatusBadge } from "../components/StatusBadge";
import type { Application, ApplicationEvent, ApplicationReview } from "../types/domain";

export function ApplicationDetails() {
  const { id } = useParams();
  const [application, setApplication] = useState<Application | null>(null);
  const [events, setEvents] = useState<ApplicationEvent[]>([]);
  const [coverLetter, setCoverLetter] = useState("");
  const [notes, setNotes] = useState("");
  const [review, setReview] = useState<ApplicationReview | null>(null);

  async function load() {
    const response = await api.get(`/applications/${id}`);
    setApplication(response.data.application);
    setEvents(response.data.events);
    setCoverLetter(response.data.application.editedCoverLetter);
    setNotes(response.data.application.notes);
  }

  useEffect(() => {
    load();
  }, [id]);

  if (!application) return <div>Loading application...</div>;
  const currentApplication = application;

  async function saveDraft() {
    const response = await api.put(`/applications/${currentApplication._id}`, {
      editedCoverLetter: coverLetter,
      notes
    });
    setApplication({ ...currentApplication, ...response.data });
  }

  async function requestReview() {
    await saveDraft();
    const response = await api.post(`/applications/${currentApplication._id}/request-review`);
    setReview(response.data);
    await load();
  }

  async function saveReview() {
    if (!review) return;
    const response = await api.put(`/application-reviews/${review._id}`, {
      coverLetter,
      reviewerNotes: review.reviewerNotes
    });
    setReview(response.data);
  }

  async function approveReview() {
    if (!review) return;
    await saveReview();
    await api.post(`/application-reviews/${review._id}/approve`);
    setReview(null);
    await load();
  }

  async function rejectReview() {
    if (!review) return;
    await api.post(`/application-reviews/${review._id}/reject`);
    setReview(null);
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="rounded border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">{application.job.title}</h1>
            <p className="mt-1 text-slate-600">{application.job.company} · {application.job.location}</p>
          </div>
          <StatusBadge status={application.status} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <section className="rounded border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Editable cover letter draft</h2>
            <div className="flex gap-2">
              <button className="btn-secondary" onClick={saveDraft}>
                <Save size={16} />
                Save
              </button>
              <button className="btn-primary" onClick={requestReview}>
                <ShieldCheck size={16} />
                Request review
              </button>
            </div>
          </div>
          <CoverLetterEditor value={coverLetter} onChange={setCoverLetter} />
          <label className="mt-3 grid gap-1 text-sm font-semibold">
            Notes
            <textarea className="input min-h-20" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
        </section>
        <ApplicationTimeline events={events} />
      </div>
      {review && (
        <ReviewBeforeSubmitModal
          review={review}
          coverLetter={coverLetter}
          setCoverLetter={setCoverLetter}
          onClose={() => setReview(null)}
          onSave={saveReview}
          onApprove={approveReview}
          onReject={rejectReview}
        />
      )}
    </div>
  );
}
