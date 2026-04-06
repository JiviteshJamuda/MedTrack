export const rolePaths = {
  Admin: "/admin",
  Doctor: "/doctor",
  Patient: "/patient",
  "Lab Tech": "/lab-tech",
  Receptionist: "/receptionist"
};

export const navByRole = {
  Admin: ["Dashboard", "Inventory", "Billing", "Users"],
  Doctor: ["Dashboard", "Appointments", "Prescriptions", "Lab Orders"],
  Patient: ["Dashboard", "Book Appointment", "Records", "Bills"],
  "Lab Tech": ["Dashboard", "Assigned Tests", "Results"],
  Receptionist: ["Dashboard", "Appointments", "Billing", "Dispense"]
};
