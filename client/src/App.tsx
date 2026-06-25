import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import { api } from "./api/client";
import { Layout } from "./components/Layout";
import { ApplicationDetails } from "./pages/ApplicationDetails";
import { Applications } from "./pages/Applications";
import { AuthPage } from "./pages/AuthPage";
import { Dashboard } from "./pages/Dashboard";
import { JobDetails } from "./pages/JobDetails";
import { Jobs } from "./pages/Jobs";
import { Profile } from "./pages/Profile";
import type { User } from "./types/domain";

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("jobipply_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((response) => setUser(response.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Loading Jobipply...</div>;

  if (!user) {
    return (
      <AuthPage
        onAuth={(token, nextUser) => {
          localStorage.setItem("jobipply_token", token);
          setUser(nextUser);
        }}
      />
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Layout
              user={user}
              onLogout={() => {
                localStorage.removeItem("jobipply_token");
                setUser(null);
              }}
            />
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<JobDetails />} />
          <Route path="applications" element={<Applications />} />
          <Route path="applications/:id" element={<ApplicationDetails />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
