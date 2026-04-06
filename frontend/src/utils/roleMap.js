export const rolePaths = {
  Admin: "/admin",
  Doctor: "/doctor",
  Patient: "/patient",
  "Lab Tech": "/lab-tech",
  Receptionist: "/receptionist"
};

export const navByRole = {
  Admin: [
    { label: "Users", to: "/admin#admin-users" },
    { label: "Departments", to: "/admin#admin-departments" },
    { label: "Inventory", to: "/admin#admin-inventory" },
    { label: "Reports", to: "/admin#admin-reports" }
  ],
  Doctor: [
    { label: "Appointments", to: "/doctor/appointments" },
    { label: "Prescriptions", to: "/doctor/prescriptions" },
    { label: "Lab Orders", to: "/doctor/lab-orders" },
    { label: "Records", to: "/doctor/records" }
  ],
  Patient: [
    { label: "Appointments", to: "/patient/appointments" },
    { label: "Records", to: "/patient/records" },
    { label: "Bills", to: "/patient/bills" }
  ],
  "Lab Tech": [
    { label: "Assigned Tests", to: "/lab-tech/tests" },
    { label: "Results", to: "/lab-tech/results" }
  ],
  Receptionist: [
    { label: "Appointments", to: "/receptionist/appointments" },
    { label: "Billing", to: "/receptionist/billing" },
    { label: "Dispense", to: "/receptionist/dispense" }
  ]
};
