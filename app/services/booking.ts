export type PatientBookingDetails = {
  name: string;
  phone: string;
};

export type BookingFieldErrors = Partial<Record<keyof PatientBookingDetails, string>>;

export function validatePatientBookingDetails(
  details: PatientBookingDetails,
): BookingFieldErrors {
  const errors: BookingFieldErrors = {};
  const trimmedName = details.name.trim();
  const phone = details.phone.trim();
  const digits = phone.replace(/\D/g, "");

  if (trimmedName.length < 2) {
    errors.name = "Enter the patient's name (at least 2 characters).";
  }

  if (digits.length < 7 || digits.length > 15 || !/^[+0-9().\-\s]+$/.test(phone)) {
    errors.phone = "Enter a valid phone number, including its country code if needed.";
  }

  return errors;
}

export function formatServiceFee(amount: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
