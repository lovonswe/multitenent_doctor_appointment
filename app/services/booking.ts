export type PatientBookingDetails = {
  name: string;
  phone: string;
};

export type BookingFieldErrors = Partial<Record<keyof PatientBookingDetails, string>>;

export type AppointmentSubmissionRequest = {
  tenantId: string;
  doctorId: string;
  patient: PatientBookingDetails;
  consultationServiceId: string;
  selectedSlot: {
    slotId: string;
    requestedDate: string;
    timeZone: string;
    durationMinutes: number;
  };
  idempotencyKey: string;
};

export type AppointmentSubmissionResult = {
  status: "pending_confirmation" | "confirmed" | "rejected";
  appointmentReference: string;
};

// Implementations must verify tenant/doctor scope server-side, revalidate the slot,
// reserve it atomically, and honor the idempotency key. No implementation is configured.
export interface AppointmentSubmissionService {
  submit(
    request: AppointmentSubmissionRequest,
    signal?: AbortSignal,
  ): Promise<AppointmentSubmissionResult>;
}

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

function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [, yearText, monthText, dayText] = match;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    date.getUTCFullYear() === Number(yearText) &&
    date.getUTCMonth() === Number(monthText) - 1 &&
    date.getUTCDate() === Number(dayText)
  );
}

function addCalendarDays(value: string, days: number): string | null {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}

export function isDateWithinBookingWindow(
  requestedDate: string,
  today: string,
  maximumDaysAhead: number,
): boolean {
  if (
    !isCalendarDate(requestedDate) ||
    !isCalendarDate(today) ||
    !Number.isInteger(maximumDaysAhead) ||
    maximumDaysAhead < 0
  ) {
    return false;
  }

  const lastBookableDate = addCalendarDays(today, maximumDaysAhead);
  return Boolean(
    lastBookableDate && requestedDate >= today && requestedDate <= lastBookableDate,
  );
}

export function formatServiceFee(amount: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
