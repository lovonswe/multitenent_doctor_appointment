"use client";

import { useEffect, useReducer, useRef, type FormEvent } from "react";
import { mockAvailabilityService } from "../services/availability";
import {
  formatServiceFee,
  isDateWithinBookingWindow,
  validatePatientBookingDetails,
} from "../services/booking";
import {
  bookingFlowReducer,
  createInitialBookingState,
} from "../services/booking-state";
import type { TenantConfig } from "../tenant-config";
import { Icon } from "../_components/icon";

function localDateValue(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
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
  const [state, dispatch] = useReducer(
    bookingFlowReducer,
    tenant.services[0]?.id ?? "",
    createInitialBookingState,
  );
  const submissionLock = useRef(false);
  const focusPatientErrorsRef = useRef(false);
  const stageHeadingRef = useRef<HTMLHeadingElement>(null);
  const serviceSelectRef = useRef<HTMLSelectElement>(null);
  const patientNameRef = useRef<HTMLInputElement>(null);
  const patientPhoneRef = useRef<HTMLInputElement>(null);
  const previousStepRef = useRef(state.step);
  const selectedService = tenant.services.find((service) => service.id === state.serviceId);
  const selectedSlot = state.slots.find(
    (slot) => slot.id === state.selectedSlotId && slot.status === "available",
  );

  useEffect(() => {
    if (
      !state.serviceId ||
      !selectedService ||
      !state.date ||
      state.availabilityState !== "loading"
    ) {
      return;
    }

    const controller = new AbortController();
    const requestId = state.availabilityRequestId;

    mockAvailabilityService
      .getSlots(
        {
          tenantId: tenant.identity.tenantId,
          doctorId: tenant.identity.doctorId,
          serviceId: state.serviceId,
          requestedDate: state.date,
          timeZone: tenant.availability.timeZone,
          slotDurationMinutes: selectedService.durationMinutes,
        },
        controller.signal,
      )
      .then((result) => {
        if (controller.signal.aborted) return;
        dispatch({ type: "availabilityLoaded", requestId, slots: result });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        dispatch({ type: "availabilityFailed", requestId });
      });

    return () => controller.abort();
  }, [
    state.availabilityRequestId,
    state.availabilityState,
    state.date,
    state.serviceId,
    selectedService,
    tenant.availability.timeZone,
    tenant.identity.doctorId,
    tenant.identity.tenantId,
  ]);

  useEffect(() => {
    if (previousStepRef.current === state.step) return;
    previousStepRef.current = state.step;
    if (state.step === "selection") serviceSelectRef.current?.focus();
    else stageHeadingRef.current?.focus();
  }, [state.step]);

  useEffect(() => {
    if (!focusPatientErrorsRef.current) return;
    focusPatientErrorsRef.current = false;
    if (state.patientErrors.name) patientNameRef.current?.focus();
    else if (state.patientErrors.phone) patientPhoneRef.current?.focus();
  }, [state.patientErrors]);

  function handleSelectionContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const today = localDateValue(new Date());

    if (!selectedService) {
      dispatch({
        type: "selectionFailed",
        field: "service",
        message: "Select a consultation type to continue.",
      });
      return;
    }

    if (!isDateWithinBookingWindow(state.date, today, tenant.booking.maximumDaysAhead)) {
      dispatch({
        type: "selectionFailed",
        field: "date",
        message: "Choose a date within the available booking period.",
      });
      return;
    }

    if (!selectedSlot) {
      dispatch({
        type: "selectionFailed",
        field: "slot",
        message: "Choose one of the available sample times.",
      });
      return;
    }

    dispatch({ type: "selectionContinued" });
  }

  function handlePatientChange(field: "name" | "phone", value: string) {
    dispatch({ type: "patientChanged", field, value });
  }

  function handlePreviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current) return;

    const errors = validatePatientBookingDetails(state.patient);
    dispatch({ type: "patientValidationFailed", errors });

    if (Object.keys(errors).length > 0) {
      focusPatientErrorsRef.current = true;
      return;
    }
    if (!selectedService || !selectedSlot || !state.date) return;

    submissionLock.current = true;
    dispatch({
      type: "previewCreated",
      preview: {
        name: state.patient.name.trim(),
        phone: state.patient.phone.trim(),
        date: state.date,
        service: selectedService,
        slot: selectedSlot,
      },
    });
  }

  function resetPreview() {
    submissionLock.current = false;
    dispatch({
      type: "reset",
      initialServiceId: tenant.services[0]?.id ?? "",
    });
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
        {state.step === "preview" && state.preview ? (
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
                <dd>{state.preview.service.title}</dd>
              </div>
              <div>
                <dt>Date &amp; time</dt>
                <dd>
                  {formatBookingDate(state.preview.date, tenant.locale)} · {state.preview.slot.time}
                </dd>
              </div>
              <div>
                <dt>Sample fee</dt>
                <dd>
                  {formatServiceFee(
                    state.preview.service.fee.amount,
                    state.preview.service.fee.currency,
                    tenant.locale,
                  )}
                </dd>
              </div>
              <div>
                <dt>Patient</dt>
                <dd>{state.preview.name}</dd>
              </div>
              <div>
                <dt>Contact number</dt>
                <dd>{state.preview.phone}</dd>
              </div>
            </dl>
            <button className="button booking-secondary-button" onClick={resetPreview} type="button">
              Create another preview
            </button>
          </div>
        ) : (
          <>
            <ol aria-label="Appointment request steps" className="booking-progress">
              <li aria-current={state.step === "selection" ? "step" : undefined}>
                <span>1</span> Visit
              </li>
              <li aria-current={state.step === "details" ? "step" : undefined}>
                <span>2</span> Details
              </li>
              <li>
                <span>3</span> Review
              </li>
            </ol>

            {state.step === "selection" ? (
              <form className="booking-form" noValidate onSubmit={handleSelectionContinue}>
                <div className="booking-fields-row">
                  <div className="booking-field">
                    <label htmlFor="consultation-type">Consultation type</label>
                    <select
                      aria-describedby={
                        state.selectionError ? "booking-selection-error" : undefined
                      }
                      aria-invalid={state.selectionErrorField === "service"}
                      id="consultation-type"
                      ref={serviceSelectRef}
                      onChange={(event) => {
                        dispatch({ type: "serviceChanged", serviceId: event.target.value });
                      }}
                      value={state.serviceId}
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
                    <p className="field-help" id="date-help">
                      Choose a date within the next {tenant.booking.maximumDaysAhead} days.
                    </p>
                    <input
                      aria-describedby={
                        state.selectionError
                          ? "date-help booking-selection-error"
                          : "date-help"
                      }
                      aria-invalid={state.selectionErrorField === "date"}
                      id="preferred-date"
                      onChange={(event) => {
                        dispatch({ type: "dateChanged", date: event.target.value });
                      }}
                      type="date"
                      value={state.date}
                    />
                  </div>
                </div>

                <fieldset
                  aria-describedby={
                    state.selectionError ? "slot-help booking-selection-error" : "slot-help"
                  }
                  aria-invalid={state.selectionErrorField === "slot"}
                  className="time-slot-field"
                >
                  <legend>
                    Available times <span>Mock preview data</span>
                  </legend>
                  <p className="field-help" id="slot-help">
                    Select a date to view example slots. Unavailable times cannot be selected.
                  </p>
                  {state.availabilityState === "idle" ? (
                    <p className="slot-message">Choose a date to view sample availability.</p>
                  ) : null}
                  {state.availabilityState === "loading" ? (
                    <p aria-live="polite" className="slot-message" role="status">
                      Loading sample times…
                    </p>
                  ) : null}
                  {state.availabilityState === "error" ? (
                    <div className="slot-error" role="alert">
                      <p>Sample times could not be loaded.</p>
                      <button
                        className="inline-retry"
                        onClick={() => {
                          dispatch({ type: "availabilityRetry" });
                        }}
                        type="button"
                      >
                        Try again
                      </button>
                    </div>
                  ) : null}
                  {state.availabilityState === "empty" ? (
                    <p className="slot-message">No sample times are available for this date.</p>
                  ) : null}
                  {state.availabilityState === "ready" ? (
                    <div className="time-slot-grid">
                      {state.slots.map((slot) => (
                        <button
                          aria-label={`${slot.time}, ${slot.status}`}
                          aria-pressed={state.selectedSlotId === slot.id}
                          className={`time-slot${state.selectedSlotId === slot.id ? " time-slot-selected" : ""}`}
                          disabled={slot.status === "unavailable"}
                          key={slot.id}
                          onClick={() => {
                            dispatch({ type: "slotSelected", slotId: slot.id });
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

                {state.selectionError ? (
                  <p className="form-error" id="booking-selection-error" role="alert">
                    {state.selectionError}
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
                    onClick={() => dispatch({ type: "backToSelection" })}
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
                    aria-describedby={state.patientErrors.name ? "patient-name-error" : undefined}
                    aria-invalid={Boolean(state.patientErrors.name)}
                    autoComplete="name"
                    id="patient-name"
                    maxLength={100}
                    onChange={(event) => handlePatientChange("name", event.target.value)}
                    ref={patientNameRef}
                    required
                    value={state.patient.name}
                  />
                  {state.patientErrors.name ? (
                    <span className="form-error" id="patient-name-error">
                      {state.patientErrors.name}
                    </span>
                  ) : null}
                </div>

                <div className="booking-field">
                  <label htmlFor="patient-phone">Phone number</label>
                  <input
                    aria-describedby={state.patientErrors.phone ? "patient-phone-error" : undefined}
                    aria-invalid={Boolean(state.patientErrors.phone)}
                    autoComplete="tel"
                    id="patient-phone"
                    inputMode="tel"
                    maxLength={24}
                    onChange={(event) => handlePatientChange("phone", event.target.value)}
                    ref={patientPhoneRef}
                    required
                    type="tel"
                    value={state.patient.phone}
                  />
                  {state.patientErrors.phone ? (
                    <span className="form-error" id="patient-phone-error">
                      {state.patientErrors.phone}
                    </span>
                  ) : null}
                </div>

                {selectedService && selectedSlot && state.date ? (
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
                          {formatBookingDate(state.date, tenant.locale)} · {selectedSlot.time}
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
