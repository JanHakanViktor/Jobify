import { useEffect, useState } from "react";
import { api } from "../api/client";
import { ProfileForm } from "../components/ProfileForm";
import type { UserProfile } from "../types/domain";

interface GmailStatus {
  connected: boolean;
  connection?: {
    googleEmail: string;
    lastScannedAt?: string;
    enabled: boolean;
  };
}

export function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [gmailStatus, setGmailStatus] = useState<GmailStatus | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/profile").then((response) => setProfile(response.data));
    loadGmailStatus();

    const params = new URLSearchParams(window.location.search);
    const gmail = params.get("gmail");
    if (gmail === "connected") setMessage("Gmail connected. Automatic status scanning is now enabled.");
    if (gmail === "error") setMessage(params.get("message") ?? "Gmail connection failed.");
  }, []);

  async function loadGmailStatus() {
    const response = await api.get("/integrations/gmail/status");
    setGmailStatus(response.data);
  }

  async function save(nextProfile: UserProfile) {
    const response = await api.put("/profile", nextProfile);
    setProfile(response.data);
    setMessage("Profile and automatic source settings saved.");
  }

  async function connectGmail() {
    const response = await api.post("/integrations/gmail/connect-url");
    window.location.href = response.data.url;
  }

  async function disconnectGmail() {
    await api.post("/integrations/gmail/disconnect");
    setMessage("Gmail scanning disconnected.");
    await loadGmailStatus();
  }

  async function scanNow() {
    setMessage("Scanning Gmail...");
    const response = await api.post("/integrations/gmail/scan-now");
    setMessage(
      `Gmail scan complete: ${response.data.scanned} messages checked, ${response.data.stored} new emails stored, ${response.data.updated} applications updated.`
    );
    await loadGmailStatus();
  }

  if (!profile) return <div>Loading profile...</div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Profile and Source Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          These facts guide discovery, scoring, and draft generation. Jobipply will not invent missing claims.
        </p>
      </div>
      {message && <div className="rounded border border-slate-200 bg-white p-3 text-sm text-pine">{message}</div>}
      <section className="rounded border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold">Gmail status tracking</h2>
            <p className="mt-1 text-sm text-slate-600">
              Read-only Gmail scanning classifies recruiter emails and updates matched application statuses.
            </p>
            {gmailStatus?.connected && (
              <p className="mt-2 text-sm text-slate-700">
                Connected as <span className="font-semibold">{gmailStatus.connection?.googleEmail}</span>
                {gmailStatus.connection?.lastScannedAt &&
                  ` · last scanned ${new Date(gmailStatus.connection.lastScannedAt).toLocaleString()}`}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {!gmailStatus?.connected && (
              <button className="btn-primary" type="button" onClick={connectGmail}>
                Connect Gmail
              </button>
            )}
            {gmailStatus?.connected && (
              <>
                <button className="btn-secondary" type="button" onClick={scanNow}>
                  Scan now
                </button>
                <button className="btn-secondary" type="button" onClick={disconnectGmail}>
                  Disconnect
                </button>
              </>
            )}
          </div>
        </div>
      </section>
      <ProfileForm profile={profile} onSubmit={save} />
    </div>
  );
}
