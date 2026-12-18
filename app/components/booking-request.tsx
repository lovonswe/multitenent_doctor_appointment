"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  mockAvailabilityService,
  type AvailabilitySlot,
} from "../services/availability";
import {
  formatServiceFee,
  validatePatientBookingDetails,
  type PatientBookingDetails,
} from "../services/booking";
import type { ConsultationService, TenantConfig } from "../tenant-config";
import { Icon } from "../_components/icon";

type AvailabilityState = "idle" | "loading" | "ready" | "empty" | "error";
type BookingStep = "selection" | "details" | "preview";

type BookingPreview = PatientBookingDetails & {
  date: string;
  service: ConsultationService;
  slot: AvailabilitySlot;
};

function localDateValue(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function addDays(date: string, days: number): string {
  const result = new Date(`${date}T12:00:00`);
  result.setDate(result.getDate() + days);
  return localDateValue(result);
}

function formatBookingDate(date: string, locale: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString(locale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function BookingRequest({ tenant }: { tenant: TenantConfig }) {
  const [serviceId, setServiceId] = useState(tenant.services[0]?.id ?? "");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [availabilityState, setAvailabilityState] = useState<AvailabilityState>("idle");
  const [retryCount, setRetryCount] = useState(0);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [step, setStep] = useState<BookingStep>("selection");
  const [patient, setPatient] = useState<PatientBookingDetails>({ name: "", phone: "" });
  const [patientErrors, setPatientErrors] = useState<
    Partial<Record<keyof PatientBookingDetails, string>>
  >({});
  const [selectionError, setSelectionError] = useState("");
  const [preview, setPreview] = useState<BookingPreview | null>(null);
  const submissionLock = useRef(false);
  const stageHeadingRef = useRef<HTMLHeadingElement>(null);
  const selectedService = tenant.services.find((service) => service.id === serviceId);
  const selectedSlot = slots.find(
    (slot) => slot.id === selectedSlotId && slot.status === "available",
  );

  useEffect(() => {
    if (!serviceId || !date) return;

    const controller = new AbortController();

    mockAvailabilityService
      .getSlots({ serviceId, date }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setSlots(result);
        setAvailabilityState(result.length > 0 ? "ready" : "empty");
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setAvailabilityState("error");
      });

    return () => controller.abort();
  }, [date, retryCount, serviceId]);

  useEffect(() => {
    if (step !== "selection") stageHeadingRef.current?.focus();
  }, [step]);

  function handleSelectionContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const today = localDateValue(new Date());
    const latestBookableDate = addDays(today, tenant.booking.maximumDaysAhead);

    if (!selectedService) {
      setSelectionError("Select a consultation type to continue.");
      return;
    }

    if (!date || date < today || date > latestBookableDate) {
      setSelectionError("Choose a date within the available booking period.");
      return;
    }

    if (!selectedSlot) {
      setSelectionError("Choose one of the available sample times.");
      return;
    }

    setSelectionError("");
    setStep("details");
  }

  function handlePatientChange(field: keyof PatientBookingDetails, value: string) {
    setPatient((current) => ({ ...current, [field]: value }));
    setPatientErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handlePreviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current) return;

    const errors = validatePatientBookingDetails(patient);
    setPatientErrors(errors);

    if (Object.keys(errors).length > 0) return;
    if (!selectedService || !selectedSlot || !date) return;

    submissionLock.current = true;
    setPreview({
      name: patient.name.trim(),
      phone: patient.phone.trim(),
      date,
      service: selectedService,
      slot: selectedSlot,
    });
    setStep("preview");
  }

  function resetPreview() {
    submissionLock.current = false;
    setPreview(null);
    setStep("selection");
    setPatient({ name: "", phone: "" });
    setPatientErrors({});
    setSelectionError("");
  }

  if (!tenant.booking.enabled || tenant.services.length === 0) return null;

  return (
    <section aria-labelledby="booking-title" className="booking-section booking-flow" id="booking">
      <div className="booking-intro">
        <span aria-hidden="true" className="booking-icon">
          <Icon name="calendar" />
        </span>
        <div>
          <p className="eyebrow">A good first step</p>
          <h2 id="booking-title">{tenant.availability.heading}</h2>
          <p>{tenant.availability.schedule}</p>
          <p className="booking-mock-note">{tenant.availability.note}</p>
          {tenant.booking.cancellationPolicy ? (
            <p className="booking-policy">{tenant.booking.cancellationPolicy}</p>
          ) : null}
        </div>
      </div>

      <div className="booking-panel">
        {step === "preview" && preview ? (
          <div aria-live="polite" className="booking-success" role="status">
            <span className="pending-badge">Pending confirmation · Preview only</span>
            <h3 ref={stageHeadingRef} tabIndex={-1}>Request preview created</h3>
            <p className="success-disclaimer">
              Nothing was sent or reserved. Connect a booking service before this form can submit a
              real request or receive confirmation.
            </p>
            <dl className="booking-summary">
              <div>
                <dt>Consultation</dt>
                <dd>{preview.service.title}</dd>
              </div>
              <div>
                <dt>Date &amp; time</dt>
                <dd>
                  {formatBookingDate(preview.date, tenant.locale)} · {preview.slot.time}
                </dd>
              </div>
              <div>
                <dt>Sample fee</dt>
                <dd>
                  {formatServiceFee(
                    preview.service.fee.amount,
                    preview.service.fee.currency,
                    tenant.locale,
                  )}
                </dd>
              </div>
              <div>
                <dt>Patient</dt>
                <dd>{preview.name}</dd>
              </div>
              <div>
                <dt>Contact number</dt>
                <dd>{preview.phone}</dd>
              </div>
            </dl>
            <button className="button booking-secondary-button" onClick={resetPreview} type="button">
              Create another preview
            </button>
          </div>
        ) : (
          <>
            <ol aria-label="Appointment request steps" className="booking-progress">
              <li aria-current={step === "selection" ? "step" : undefined}>
                <span>1</span> Visit
              </li>
              <li aria-current={step === "details" ? "step" : undefined}>
                <span>2</span> Details
              </li>
              <li>
                <span>3</span> Review
              </li>
            </ol>

            {step === "selection" ? (
              <form className="booking-form" noValidate onSubmit={handleSelectionContinue}>
                <div className="booking-fields-row">
                  <div className="booking-field">
                    <label htmlFor="consultation-type">Consultation type</label>
                    <select
                      id="consultation-type"
                      onChange={(event) => {
                        setServiceId(event.target.value);
                        setSlots([]);
                        setSelectedSlotId("");
                        setSelectionError("");
                        setAvailabilityState(date ? "loading" : "idle");
                      }}
                      value={serviceId}
                    >
                      {tenant.services.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.title} ·{" "}
                          {formatServiceFee(service.fee.amount, service.fee.currency, tenant.locale)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="booking-field">
                    <label htmlFor="preferred-date">Preferred date</label>
                    <input
                      id="preferred-date"
                      onChange={(event) => {
                        setDate(event.target.value);
                        setSlots([]);
                        setSelectedSlotId("");
                        setSelectionError("");
                        setAvailabilityState(event.target.value ? "loading" : "idle");
                      }}
                      type="date"
                      value={date}
                    />
                  </div>
                </div>

                <fieldset
                  aria-describedby="slot-help"
                  aria-invalid={Boolean(selectionError && !selectedSlot)}
                  className="time-slot-field"
                >
                  <legend>
                    Available times <span>Mock preview data</span>
                  </legend>
                  <p className="field-help" id="slot-help">
                    Select a date to view example slots. Unavailable times cannot be selected.
                  </p>
                  {availabilityState === "idle" ? (
                    <p className="slot-message">Choose a date to view sample availability.</p>
                  ) : null}
                  {availabilityState === "loading" ? (
                    <p aria-live="polite" className="slot-message" role="status">
                      Loading sample times…
                    </p>
                  ) : null}
                  {availabilityState === "error" ? (
                    <div className="slot-error" role="alert">
                      <p>Sample times could not be loaded.</p>
                      <button
                        className="inline-retry"
                        onClick={() => {
                          setAvailabilityState("loading");
                          setRetryCount((count) => count + 1);
                        }}
                        type="button"
                      >
                        Try again
                      </button>
                    </div>
                  ) : null}
                  {availabilityState === "empty" ? (
                    <p className="slot-message">No sample times are available for this date.</p>
                  ) : null}
                  {availabilityState === "ready" ? (
                    <div className="time-slot-grid">
                      {slots.map((slot) => (
                        <button
                          aria-label={`${slot.time}, ${slot.status}`}
                          aria-pressed={selectedSlotId === slot.id}
                          className={`time-slot${selectedSlotId === slot.id ? " time-slot-selected" : ""}`}
                          disabled={slot.status === "unavailable"}
                          key={slot.id}
                          onClick={() => {
                            setSelectedSlotId(slot.id);
                            setSelectionError("");
                          }}
                          type="button"
                        >
                          <span>{slot.time}</span>
                          <small>{slot.status === "available" ? "Available" : "Unavailable"}</small>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </fieldset>

                {selectionError ? (
                  <p className="form-error" id="booking-selection-error" role="alert">
                    {selectionError}
                  </p>
                ) : null}

                <button className="button booking-next-button" type="submit">
                  Continue to your details <Icon name="arrow" />
                </button>
              </form>
            ) : (
              <form className="booking-form" noValidate onSubmit={handlePreviewSubmit}>
                <div className="booking-step-heading">
                  <button
                    className="back-link"
                    onClick={() => setStep("selection")}
                    type="button"
                  >
                    <span aria-hidden="true">←</span> Change visit
                  </button>
                  <h3 ref={stageHeadingRef} tabIndex={-1}>Your contact details</h3>
                  <p>Only information needed to request an appointment.</p>
                </div>

                <div className="booking-field">
                  <label htmlFor="patient-name">Patient name</label>
                  <input
                    aria-describedby={patientErrors.name ? "patient-name-error" : undefined}
                    aria-invalid={Boolean(patientErrors.name)}
                    autoComplete="name"
                    id="patient-name"
                    maxLength={100}
                    onChange={(event) => handlePatientChange("name", event.target.value)}
                    required
                    value={patient.name}
                  />
                  {patientErrors.name ? (
                    <span className="form-error" id="patient-name-error">
                      {patientErrors.name}
                    </span>
                  ) : null}
                </div>

                <div className="booking-field">
                  <label htmlFor="patient-phone">Phone number</label>
                  <input
                    aria-describedby={patientErrors.phone ? "patient-phone-error" : undefined}
                    aria-invalid={Boolean(patientErrors.phone)}
                    autoComplete="tel"
                    id="patient-phone"
                    inputMode="tel"
                    maxLength={24}
                    onChange={(event) => handlePatientChange("phone", event.target.value)}
                    required
                    type="tel"
                    value={patient.phone}
                  />
                  {patientErrors.phone ? (
                    <span className="form-error" id="patient-phone-error">
                      {patientErrors.phone}
                    </span>
                  ) : null}
                </div>

                {selectedService && selectedSlot && date ? (
                  <div aria-label="Appointment summary" className="booking-review">
                    <p className="eyebrow">Request summary</p>
                    <dl className="booking-summary">
                      <div>
                        <dt>Consultation</dt>
                        <dd>{selectedService.title}</dd>
                      </div>
                      <div>
                        <dt>Date &amp; time</dt>
                        <dd>
                          {formatBookingDate(date, tenant.locale)} · {selectedSlot.time}
                        </dd>
                      </div>
                      <div>
                        <dt>Sample fee</dt>
                        <dd>
                          {formatServiceFee(
                            selectedService.fee.amount,
                            selectedService.fee.currency,
                            tenant.locale,
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ) : null}

                <p className="preview-only-note">
                  Demo only: submitting creates a local preview. It does not send your details or
                  reserve a time.
                </p>
                <button
                  className="button booking-next-button"
                  type="submit"
                >
                  Submit request <Icon name="arrow" />
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </section>
  );
}
