import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { clearAuthSession, getStoredUser } from "../utils/auth";

export default function DashboardLayout({ role, title, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();

  useEffect(() => {
    if (!location.hash) {
      return;
    }

    const element = document.getElementById(location.hash.replace("#", ""));

    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.hash]);

  function handleLogout() {
    clearAuthSession();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <Sidebar role={role} user={user} onLogout={handleLogout} />
      <main className="flex-1 p-6 lg:p-8">
        <header className="mb-6 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-brand-700">{role} workspace</p>
              <h2 className="mt-2 text-3xl font-semibold text-slate-800">{title}</h2>
              <p className="mt-2 text-slate-500">
                Welcome back, <span className="font-semibold text-slate-800">{user?.username || "MedTrack user"}</span>.
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">{user?.email || "No email available"}</p>
              <p>Manage your work, profile, and active session from this space.</p>
            </div>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
