import DashboardLayout from "../../layouts/DashboardLayout";

export default function AdminDashboard() {
  return (
    <DashboardLayout role="Admin" title="Admin Dashboard">
      <div className="grid gap-4 md:grid-cols-3">
        {["Users", "Inventory", "Billing"].map((card) => (
          <div key={card} className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold">{card}</h3>
            <p className="text-sm text-slate-500">Operational overview card</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
