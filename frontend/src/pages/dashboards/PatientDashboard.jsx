import DashboardLayout from "../../layouts/DashboardLayout";

export default function PatientDashboard() {
  return (
    <DashboardLayout role="Patient" title="Patient Dashboard">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm">Book appointments</div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">Medical records and bills</div>
      </div>
    </DashboardLayout>
  );
}
