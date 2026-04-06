import { navByRole } from "../utils/roleMap";

export default function Sidebar({ role = "Patient" }) {
  const items = navByRole[role] || [];

  return (
    <aside className="min-h-screen w-64 bg-brand-900 p-6 text-white">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">MedTrack</h1>
        <p className="text-sm text-sky-100">Hospital Management System</p>
      </div>

      <nav className="space-y-3">
        {items.map((item) => (
          <div key={item} className="rounded-lg bg-white/10 px-4 py-3 text-sm">
            {item}
          </div>
        ))}
      </nav>
    </aside>
  );
}
