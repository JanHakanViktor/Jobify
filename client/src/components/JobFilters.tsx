import { SlidersHorizontal } from "lucide-react";

export function JobFilters({
  highMatchOnly,
  setHighMatchOnly
}: {
  highMatchOnly: boolean;
  setHighMatchOnly: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded border border-slate-200 bg-white p-3">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <SlidersHorizontal size={17} />
        Automatic discovery feed
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={highMatchOnly}
          onChange={(event) => setHighMatchOnly(event.target.checked)}
        />
        High match only
      </label>
    </div>
  );
}
