import type { AvailabilityLookupRequest } from "./api-contracts";

export type { IanaTimeZone } from "./api-contracts";
export type AvailabilityRequest = AvailabilityLookupRequest;

export type AvailabilitySlot = {
  id: string;
  time: string;
  status: "available" | "unavailable";
};

// Doctor/service IDs are selection references. Tenant scope must come from a trusted host,
// and the server must verify that both references belong to that tenant.
export interface AvailabilityService {
  getSlots(request: AvailabilityRequest, signal: AbortSignal): Promise<AvailabilitySlot[]>;
}

const previewSlots: AvailabilitySlot[] = [
  { id: "10-00", time: "10:00 am", status: "available" },
  { id: "10-30", time: "10:30 am", status: "available" },
  { id: "11-00", time: "11:00 am", status: "unavailable" },
  { id: "11-30", time: "11:30 am", status: "available" },
  { id: "02-00", time: "2:00 pm", status: "available" },
  { id: "02-30", time: "2:30 pm", status: "unavailable" },
];

// Local fixture data only; it is not live or reserved. Production scope must be server-authorized.
export const mockAvailabilityService: AvailabilityService = {
  async getSlots(_request, signal) {
    await new Promise<void>((resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException("Availability request was cancelled.", "AbortError"));
        return;
      }

      const onAbort = () => {
        window.clearTimeout(timeout);
        reject(new DOMException("Availability request was cancelled.", "AbortError"));
      };
      const timeout = window.setTimeout(() => {
        signal.removeEventListener("abort", onAbort);
        resolve();
      }, 250);
      signal.addEventListener(
        "abort",
        onAbort,
        { once: true },
      );
    });

    if (signal.aborted) {
      throw new DOMException("Availability request was cancelled.", "AbortError");
    }

    return previewSlots.map((slot) => ({ ...slot }));
  },
};
