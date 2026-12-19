declare const ianaTimeZoneBrand: unique symbol;

export type IanaTimeZone = string & {
  readonly [ianaTimeZoneBrand]: "IanaTimeZone";
};

export function parseIanaTimeZone(value: unknown): IanaTimeZone | null {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > 100 ||
    value.trim() !== value ||
    /^(?:GMT)?[+-]/i.test(value)
  ) {
    return null;
  }

  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return value as IanaTimeZone;
  } catch {
    return null;
  }
}

export type PatientBookingInput = {
  name: string;
  phone: string;
};

export type AvailabilityLookupRequest = {
  doctorId: string;
  serviceId: string;
  requestedDate: string;
  timeZone: IanaTimeZone;
};

export type ApiAvailabilitySlot = {
  slotId: string;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  status: "available" | "unavailable";
};

export type AvailabilityLookupResponse = {
  availabilityToken: string;
  expiresAt: string;
  timeZone: IanaTimeZone;
  slots: ApiAvailabilitySlot[];
};

export type CreateAppointmentRequest = {
  doctorId: string;
  serviceId: string;
  slotId: string;
  availabilityToken: string;
  patient: PatientBookingInput;
};

export type CreateAppointmentRequestOptions = {
  idempotencyKey: string;
  signal?: AbortSignal;
};

export type AppointmentRequestStatus =
  | "pending_confirmation"
  | "confirmed"
  | "declined"
  | "cancelled";

export type CreateAppointmentResponse = {
  requestId: string;
  appointmentReference: string;
  status: AppointmentRequestStatus;
  createdAt: string;
  doctorId: string;
  serviceId: string;
  slot: {
    slotId: string;
    startsAt: string;
    endsAt: string;
    timeZone: IanaTimeZone;
    durationMinutes: number;
  };
};

export type ApiProblemCode =
  | "VALIDATION_ERROR"
  | "INVALID_REFERENCE"
  | "AVAILABILITY_EXPIRED"
  | "SLOT_UNAVAILABLE"
  | "IDEMPOTENCY_CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export type ApiProblem = {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code: ApiProblemCode;
  fieldErrors?: Record<string, string>;
  retryable?: boolean;
};

// Wire-contract only: no HTTP implementation is configured in this preview application.
export interface PublicAppointmentApi {
  getAvailability(
    request: AvailabilityLookupRequest,
    signal?: AbortSignal,
  ): Promise<AvailabilityLookupResponse>;
  createAppointment(
    request: CreateAppointmentRequest,
    options: CreateAppointmentRequestOptions,
  ): Promise<CreateAppointmentResponse>;
}
