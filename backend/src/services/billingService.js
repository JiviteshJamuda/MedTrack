import { env } from "../config/env.js";
import { createBillingEntry, findPatientAndMedicineTotalByAppointment } from "../repositories/billingRepository.js";

export async function generateBillForAppointment(appointmentId) {
  const billingBase = await findPatientAndMedicineTotalByAppointment(appointmentId);

  if (!billingBase) {
    const error = new Error("Appointment not found for billing.");
    error.statusCode = 404;
    throw error;
  }

  const totalAmt = Number(billingBase.medicine_total) + env.consultationFee;
  const billId = await createBillingEntry({
    patientId: billingBase.patient_id,
    appointmentId,
    totalAmt
  });

  return {
    billId,
    consultationFee: env.consultationFee,
    medicineTotal: Number(billingBase.medicine_total),
    totalAmt
  };
}
