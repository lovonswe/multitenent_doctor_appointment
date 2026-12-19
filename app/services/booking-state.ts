import type { AvailabilitySlot } from "./availability";
import type {
  BookingFieldErrors,
  PatientBookingDetails,
} from "./booking";
import type { ConsultationService } from "../tenant-config";

export type BookingStep = "selection" | "details" | "preview";
export type AvailabilityState = "idle" | "loading" | "ready" | "empty" | "error";

export type BookingPreview = PatientBookingDetails & {
  date: string;
  service: ConsultationService;
  slot: AvailabilitySlot;
};

export type BookingFlowState = {
  serviceId: string;
  date: string;
  slots: AvailabilitySlot[];
  availabilityState: AvailabilityState;
  availabilityRequestId: number;
  selectedSlotId: string;
  step: BookingStep;
  patient: PatientBookingDetails;
  patientErrors: BookingFieldErrors;
  selectionError: string;
  selectionErrorField: "service" | "date" | "slot" | null;
  preview: BookingPreview | null;
};

export type BookingFlowAction =
  | { type: "serviceChanged"; serviceId: string }
  | { type: "dateChanged"; date: string }
  | { type: "availabilityRetry" }
  | { type: "availabilityLoaded"; requestId: number; slots: AvailabilitySlot[] }
  | { type: "availabilityFailed"; requestId: number }
  | { type: "slotSelected"; slotId: string }
  | {
      type: "selectionFailed";
      field: "service" | "date" | "slot";
      message: string;
    }
  | { type: "selectionContinued" }
  | { type: "patientChanged"; field: keyof PatientBookingDetails; value: string }
  | { type: "patientValidationFailed"; errors: BookingFieldErrors }
  | { type: "previewCreated"; preview: BookingPreview }
  | { type: "backToSelection" }
  | { type: "reset"; initialServiceId: string };

export function createInitialBookingState(serviceId: string): BookingFlowState {
  return {
    serviceId,
    date: "",
    slots: [],
    availabilityState: "idle",
    availabilityRequestId: 0,
    selectedSlotId: "",
    step: "selection",
    patient: { name: "", phone: "" },
    patientErrors: {},
    selectionError: "",
    selectionErrorField: null,
    preview: null,
  };
}

export function bookingFlowReducer(
  state: BookingFlowState,
  action: BookingFlowAction,
): BookingFlowState {
  switch (action.type) {
    case "serviceChanged":
      return {
        ...state,
        serviceId: action.serviceId,
        slots: [],
        availabilityRequestId: state.availabilityRequestId + 1,
        availabilityState: state.date ? "loading" : "idle",
        selectedSlotId: "",
        selectionError: "",
        selectionErrorField: null,
      };
    case "dateChanged":
      return {
        ...state,
        date: action.date,
        slots: [],
        availabilityRequestId: state.availabilityRequestId + 1,
        availabilityState: action.date ? "loading" : "idle",
        selectedSlotId: "",
        selectionError: "",
        selectionErrorField: null,
      };
    case "availabilityRetry":
      if (!state.serviceId || !state.date) return state;
      return {
        ...state,
        slots: [],
        availabilityRequestId: state.availabilityRequestId + 1,
        availabilityState: "loading",
        selectedSlotId: "",
        selectionError: "",
        selectionErrorField: null,
      };
    case "availabilityLoaded":
      if (action.requestId !== state.availabilityRequestId) return state;
      return {
        ...state,
        slots: action.slots,
        availabilityState: action.slots.length > 0 ? "ready" : "empty",
      };
    case "availabilityFailed":
      if (action.requestId !== state.availabilityRequestId) return state;
      return {
        ...state,
        slots: [],
        availabilityState: "error",
        selectedSlotId: "",
      };
    case "slotSelected":
      if (
        state.availabilityState !== "ready" ||
        !state.slots.some((slot) => slot.id === action.slotId && slot.status === "available")
      ) {
        return state;
      }
      return {
        ...state,
        selectedSlotId: action.slotId,
        selectionError: "",
        selectionErrorField: null,
      };
    case "selectionFailed":
      return {
        ...state,
        selectionError: action.message,
        selectionErrorField: action.field,
      };
    case "selectionContinued":
      if (
        state.availabilityState !== "ready" ||
        !state.slots.some(
          (slot) => slot.id === state.selectedSlotId && slot.status === "available",
        )
      ) {
        return state;
      }
      return {
        ...state,
        selectionError: "",
        selectionErrorField: null,
        step: "details",
      };
    case "patientChanged":
      return {
        ...state,
        patient: { ...state.patient, [action.field]: action.value },
        patientErrors: { ...state.patientErrors, [action.field]: undefined },
      };
    case "patientValidationFailed":
      return { ...state, patientErrors: action.errors };
    case "previewCreated":
      if (state.step !== "details") return state;
      return { ...state, preview: action.preview, step: "preview" };
    case "backToSelection":
      return { ...state, step: "selection" };
    case "reset":
      return createInitialBookingState(action.initialServiceId);
  }
}
