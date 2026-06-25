import { BriefcaseBusiness } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { api } from "../api/client";
import type { User } from "../types/domain";

export function AuthPage({ onAuth }: { onAuth: (token: string, user: User) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("demo@jobipply.local");
  const [name, setName] = useState("Demo User");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(path, { email, name, password });
      onAuth(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-fog p-4 text-ink">
      <form className="w-full max-w-md rounded border border-slate-200 bg-white p-6 shadow-soft" onSubmit={submit}>
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded bg-pine p-2 text-white">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Jobipply</h1>
            <p className="text-sm text-slate-500">Automatic job discovery copilot</p>
          </div>
        </div>
        {mode === "register" && (
          <label className="grid gap-1 text-sm font-semibold">
            Name
            <input className="input" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
        )}
        <label className="mt-3 grid gap-1 text-sm font-semibold">
          Email
          <input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="mt-3 grid gap-1 text-sm font-semibold">
          Password
          <input
            className="input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error && <div className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</div>}
        <button className="btn-primary mt-5 w-full justify-center" type="submit">
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
        <button
          className="mt-4 w-full text-center text-sm font-semibold text-pine"
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? "Create an account" : "Use existing account"}
        </button>
      </form>
    </div>
  );
}
