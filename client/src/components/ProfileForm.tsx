import type { FormEvent } from "react";
import { useState } from "react";
import type { UserProfile } from "../types/domain";
import { joinList, splitList } from "../utils/text";

const sourceNames = [
  "MockJobSourceAdapter",
  "ArbetsformedlingenJobTechAdapter",
  "EuresAdapter",
  "CompanyCareerPageAdapter",
  "LicensedProviderAdapter"
];

export function ProfileForm({ profile, onSubmit }: { profile: UserProfile; onSubmit: (profile: UserProfile) => void }) {
  const [draft, setDraft] = useState(profile);

  function update<K extends keyof UserProfile>(key: K, value: UserProfile[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit(draft);
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <section className="rounded border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-bold">Profile facts</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Field label="Skills" value={joinList(draft.skills)} onChange={(value) => update("skills", splitList(value))} />
          <Field
            label="Preferred roles"
            value={joinList(draft.preferredRoles)}
            onChange={(value) => update("preferredRoles", splitList(value))}
          />
          <Field
            label="Preferred locations"
            value={joinList(draft.preferredLocations)}
            onChange={(value) => update("preferredLocations", splitList(value))}
          />
          <Field
            label="Salary expectations"
            value={draft.salaryExpectations}
            onChange={(value) => update("salaryExpectations", value)}
          />
          <Field
            label="Work authorization"
            value={draft.workAuthorization}
            onChange={(value) => update("workAuthorization", value)}
          />
          <label className="grid gap-1 text-sm font-semibold">
            Remote preference
            <select
              className="input"
              value={draft.remotePreference}
              onChange={(event) => update("remotePreference", event.target.value as UserProfile["remotePreference"])}
            >
              <option value="any">Any</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </label>
        </div>
        <TextArea label="Resume/CV text" value={draft.resumeText} onChange={(value) => update("resumeText", value)} />
        <TextArea
          label="Experience summary"
          value={draft.experienceSummary}
          onChange={(value) => update("experienceSummary", value)}
        />
        <TextArea
          label="Cover letter template"
          value={draft.coverLetterTemplate}
          onChange={(value) => update("coverLetterTemplate", value)}
        />
        <Field
          label="Forbidden claims"
          value={joinList(draft.forbiddenClaims)}
          onChange={(value) => update("forbiddenClaims", splitList(value))}
        />
      </section>

      <section className="rounded border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-bold">Automatic source settings</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {sourceNames.map((name) => (
            <label key={name} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.sourceSettings.sources[name] ?? false}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    sourceSettings: {
                      ...current.sourceSettings,
                      sources: { ...current.sourceSettings.sources, [name]: event.target.checked }
                    }
                  }))
                }
              />
              {name.replace("Adapter", "")}
            </label>
          ))}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Field
            label="Role keywords"
            value={joinList(draft.sourceSettings.roleKeywords)}
            onChange={(value) =>
              setDraft((current) => ({
                ...current,
                sourceSettings: { ...current.sourceSettings, roleKeywords: splitList(value) }
              }))
            }
          />
          <Field
            label="Discovery locations"
            value={joinList(draft.sourceSettings.locations)}
            onChange={(value) =>
              setDraft((current) => ({
                ...current,
                sourceSettings: { ...current.sourceSettings, locations: splitList(value) }
              }))
            }
          />
          <label className="grid gap-1 text-sm font-semibold">
            Discovery remote preference
            <select
              className="input"
              value={draft.sourceSettings.remotePreference}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  sourceSettings: {
                    ...current.sourceSettings,
                    remotePreference: event.target.value as UserProfile["remotePreference"]
                  }
                }))
              }
            >
              <option value="any">Any</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Minimum match score
            <input
              className="input"
              type="number"
              min={0}
              max={100}
              value={draft.sourceSettings.minimumMatchScore}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  sourceSettings: { ...current.sourceSettings, minimumMatchScore: Number(event.target.value) }
                }))
              }
            />
          </label>
        </div>
      </section>

      <div className="flex justify-end">
        <button className="btn-primary" type="submit">
          Save profile
        </button>
      </div>
    </form>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      <input className="input" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="mt-4 grid gap-1 text-sm font-semibold">
      {label}
      <textarea
        className="min-h-28 rounded border border-slate-300 p-3 font-normal leading-6 outline-none focus:border-pine"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
