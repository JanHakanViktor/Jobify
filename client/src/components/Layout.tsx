import { BriefcaseBusiness, FileCheck2, Gauge, Settings } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import type { User } from "../types/domain";

const nav = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { to: "/applications", label: "Applications", icon: FileCheck2 },
  { to: "/profile", label: "Profile", icon: Settings }
];

export function Layout({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <div className="min-h-screen bg-fog text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 md:block">
        <div className="mb-8">
          <div className="text-xl font-bold">Jobipply</div>
          <div className="mt-1 text-sm text-slate-500">Application copilot</div>
        </div>
        <nav className="space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded px-3 py-2 text-sm font-medium ${
                    isActive ? "bg-pine text-white" : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="absolute bottom-5 left-4 right-4 border-t border-slate-200 pt-4">
          <div className="truncate text-sm font-semibold">{user.name}</div>
          <div className="truncate text-xs text-slate-500">{user.email}</div>
          <button className="mt-3 text-sm font-semibold text-coral" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="md:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="mb-4 flex gap-2 overflow-x-auto md:hidden">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} className="rounded bg-white px-3 py-2 text-sm shadow-sm">
                {item.label}
              </NavLink>
            ))}
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
