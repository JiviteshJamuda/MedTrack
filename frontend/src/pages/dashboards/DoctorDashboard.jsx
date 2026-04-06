import DashboardLayout from "../../layouts/DashboardLayout";

export default function DoctorDashboard() {
  return (
    <DashboardLayout role="Doctor" title="Doctor Dashboard">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm">Assigned appointments</div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">Prescription and lab test actions</div>
      </div>
    </DashboardLayout>
  );
}
