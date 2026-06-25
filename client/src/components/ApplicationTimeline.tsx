import type { ApplicationEvent } from "../types/domain";

export function ApplicationTimeline({ events }: { events: ApplicationEvent[] }) {
  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <h2 className="text-base font-bold">Timeline</h2>
      <div className="mt-4 space-y-3">
        {events.length === 0 && <p className="text-sm text-slate-500">No events yet.</p>}
        {events.map((event) => (
          <div key={event._id} className="border-l-2 border-pine/30 pl-3">
            <div className="text-sm font-semibold">{event.message}</div>
            <div className="text-xs text-slate-500">{new Date(event.createdAt).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
