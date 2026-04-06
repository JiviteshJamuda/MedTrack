import { NavLink, useLocation } from "react-router-dom";
import { navByRole, rolePaths } from "../utils/roleMap";

export default function Sidebar({ role = "Patient", user, onLogout }) {
  const location = useLocation();
  const dashboardPath = rolePaths[role] || "/patient";
  const items = navByRole[role] || [];

  const linkClassName = ({ isActive }) =>
    `block rounded-xl px-4 py-3 text-sm transition ${
      isActive ? "bg-white text-brand-900" : "bg-white/10 text-white hover:bg-white/20"
    }`;

  return (
    <aside className="flex min-h-screen w-72 flex-col bg-brand-900 p-6 text-white">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">MedTrack</h1>
        <p className="text-sm text-sky-100">Hospital Management System</p>
      </div>

      <div className="mb-8 rounded-2xl bg-white/10 p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-sky-100">Signed in as</p>
        <p className="mt-2 text-lg font-semibold">{user?.username || "User"}</p>
        <p className="text-sm text-sky-100">{role}</p>
      </div>

      <nav className="space-y-3">
        <NavLink className={linkClassName} to={dashboardPath}>
          Dashboard
        </NavLink>
        {role === "Admin" || role === "Receptionist" ? (
          <NavLink className={linkClassName} to="/inventory">
            Inventory
          </NavLink>
        ) : null}
        <NavLink className={linkClassName} to="/profile">
          Profile
        </NavLink>
      </nav>

      <div className="mt-8">
        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-sky-100">Quick areas</p>
        <div className="space-y-2">
          {items.map((item) => (
            <NavLink
              key={item.label}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 text-sm transition ${
                  isActive ? "bg-white text-brand-900" : "bg-white/10 text-sky-50 hover:bg-white/20"
                }`
              }
              to={item.to}
            >
              <div className="flex items-center justify-between gap-3">
                <span>{item.label}</span>
                {location.pathname === item.to.split("#")[0] ? <span className="text-xs text-brand-700">Open</span> : null}
              </div>
            </NavLink>
          ))}
        </div>
      </div>

      <button
        className="mt-auto rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
        type="button"
        onClick={onLogout}
      >
        Logout
      </button>
    </aside>
  );
}
