import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { registerTypeScript } from "../test-typescript-loader.mjs";

registerTypeScript();
const require = createRequire(import.meta.url);
const { tenantConfig } = require("../tenant-config.ts");
const { bookingFlowReducer, createInitialBookingState } = require("./booking-state.ts");

const availableSlot = { id: "slot-a", time: "10:00 am", status: "available" };
const unavailableSlot = { id: "slot-b", time: "10:30 am", status: "unavailable" };

function loadSlots(state, slots = [availableSlot, unavailableSlot]) {
  return bookingFlowReducer(state, {
    type: "availabilityLoaded",
    requestId: state.availabilityRequestId,
    slots,
  });
}

test("changing service or date clears a selected slot and invalidates earlier requests", () => {
  let state = createInitialBookingState("in-person");
  state = bookingFlowReducer(state, { type: "dateChanged", date: "2026-04-15" });
  state = loadSlots(state);
  state = bookingFlowReducer(state, { type: "slotSelected", slotId: availableSlot.id });

  const serviceChanged = bookingFlowReducer(state, {
    type: "serviceChanged",
    serviceId: "online",
  });
  assert.equal(serviceChanged.selectedSlotId, "");
  assert.equal(serviceChanged.availabilityState, "loading");
  assert.equal(serviceChanged.availabilityRequestId, state.availabilityRequestId + 1);

  const dateChanged = bookingFlowReducer(state, {
    type: "dateChanged",
    date: "2026-04-16",
  });
  assert.equal(dateChanged.selectedSlotId, "");
  assert.deepEqual(dateChanged.slots, []);
  assert.equal(dateChanged.availabilityRequestId, state.availabilityRequestId + 1);
});

test("late availability success or failure cannot replace the latest date result", () => {
  let state = createInitialBookingState("in-person");
  state = bookingFlowReducer(state, { type: "dateChanged", date: "2026-04-15" });
  const firstRequestId = state.availabilityRequestId;
  state = bookingFlowReducer(state, { type: "dateChanged", date: "2026-04-16" });
  const latestState = state;
  const latestRequestId = state.availabilityRequestId;

  assert.equal(
    bookingFlowReducer(state, {
      type: "availabilityLoaded",
      requestId: firstRequestId,
      slots: [availableSlot],
    }),
    latestState,
  );
  assert.equal(
    bookingFlowReducer(state, {
      type: "availabilityFailed",
      requestId: firstRequestId,
    }),
    latestState,
  );

  state = bookingFlowReducer(state, {
    type: "availabilityLoaded",
    requestId: latestRequestId,
    slots: [availableSlot],
  });
  assert.equal(state.availabilityState, "ready");
  assert.deepEqual(state.slots, [availableSlot]);
});

test("empty availability and failures can be retried without accepting stale results", () => {
  let state = createInitialBookingState("in-person");
  state = bookingFlowReducer(state, { type: "dateChanged", date: "2026-04-15" });
  state = loadSlots(state, []);
  assert.equal(state.availabilityState, "empty");

  state = bookingFlowReducer(state, { type: "availabilityRetry" });
  const retryId = state.availabilityRequestId;
  assert.equal(state.availabilityState, "loading");
  state = bookingFlowReducer(state, { type: "availabilityFailed", requestId: retryId });
  assert.equal(state.availabilityState, "error");
  state = bookingFlowReducer(state, { type: "availabilityRetry" });
  assert.equal(state.availabilityState, "loading");
  assert.equal(state.availabilityRequestId, retryId + 1);
  assert.equal(
    bookingFlowReducer(state, { type: "availabilityFailed", requestId: retryId }),
    state,
  );
});

test("only available slots advance the flow, and back/reset preserve or clear the right state", () => {
  let state = createInitialBookingState("in-person");
  state = bookingFlowReducer(state, { type: "dateChanged", date: "2026-04-15" });
  state = loadSlots(state);
  const beforeUnavailableSelection = state;
  state = bookingFlowReducer(state, { type: "slotSelected", slotId: unavailableSlot.id });
  assert.equal(state, beforeUnavailableSelection);
  state = bookingFlowReducer(state, { type: "slotSelected", slotId: availableSlot.id });
  state = bookingFlowReducer(state, { type: "selectionContinued" });
  assert.equal(state.step, "details");

  state = bookingFlowReducer(state, {
    type: "patientChanged",
    field: "name",
    value: "Sample Patient",
  });
  state = bookingFlowReducer(state, { type: "backToSelection" });
  assert.equal(state.step, "selection");
  assert.equal(state.selectedSlotId, availableSlot.id);
  assert.equal(state.patient.name, "Sample Patient");

  state = bookingFlowReducer(state, { type: "reset", initialServiceId: "online" });
  assert.equal(state.serviceId, "online");
  assert.equal(state.date, "");
  assert.equal(state.selectedSlotId, "");
  assert.deepEqual(state.patient, { name: "", phone: "" });
  assert.equal(state.availabilityState, "idle");
});

test("preview transition is one-way until a new request is explicitly started", () => {
  let state = createInitialBookingState("in-person");
  state = bookingFlowReducer(state, { type: "dateChanged", date: "2026-04-15" });
  state = loadSlots(state);
  state = bookingFlowReducer(state, { type: "slotSelected", slotId: availableSlot.id });
  state = bookingFlowReducer(state, { type: "selectionContinued" });
  const preview = {
    name: "Sample Patient",
    phone: "+880 1712-345678",
    date: state.date,
    service: tenantConfig.services[0],
    slot: availableSlot,
  };
  state = bookingFlowReducer(state, { type: "previewCreated", preview });
  assert.equal(state.step, "preview");
  assert.equal(
    bookingFlowReducer(state, { type: "previewCreated", preview }),
    state,
  );
});
