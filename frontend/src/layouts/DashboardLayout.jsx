import Sidebar from "../components/Sidebar";

export default function DashboardLayout({ role, title, children }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar role={role} />
      <main className="flex-1 p-8">
        <header className="mb-6">
          <h2 className="text-3xl font-semibold text-slate-800">{title}</h2>
          <p className="text-slate-500">Role-based workspace for {role}</p>
        </header>
        {children}
      </main>
    </div>
  );
}
