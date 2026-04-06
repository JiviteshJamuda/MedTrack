import DashboardLayout from "../../layouts/DashboardLayout";

export default function ReceptionistDashboard() {
  return (
    <DashboardLayout role="Receptionist" title="Receptionist Dashboard">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm">Appointment coordination</div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">Billing and dispense workflows</div>
      </div>
    </DashboardLayout>
  );
}
