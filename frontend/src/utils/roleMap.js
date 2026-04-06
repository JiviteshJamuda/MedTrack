export const rolePaths = {
  Admin: "/admin",
  Doctor: "/doctor",
  Patient: "/patient",
  "Lab Tech": "/lab-tech",
  Receptionist: "/receptionist"
};

export const navByRole = {
  Admin: [
    { label: "Users", anchor: "admin-users" },
    { label: "Departments", anchor: "admin-departments" },
    { label: "Inventory", anchor: "admin-inventory" },
    { label: "Reports", anchor: "admin-reports" }
  ],
  Doctor: [
    { label: "Appointments", anchor: "doctor-appointments" },
    { label: "Prescriptions", anchor: "doctor-prescriptions" },
    { label: "Lab Orders", anchor: "doctor-lab-orders" }
  ],
  Patient: [
    { label: "Book Appointment", anchor: "patient-booking" },
    { label: "Records", anchor: "patient-records" },
    { label: "Bills", anchor: "patient-bills" }
  ],
  "Lab Tech": [
    { label: "Assigned Tests", anchor: "lab-assigned-tests" },
    { label: "Results", anchor: "lab-update-results" },
    { label: "Work Queue", anchor: "lab-assigned-tests" }
  ],
  Receptionist: [
    { label: "Appointments", anchor: "receptionist-booking" },
    { label: "Billing", anchor: "receptionist-billing" },
    { label: "Dispense", anchor: "receptionist-dispense" }
  ]
};
