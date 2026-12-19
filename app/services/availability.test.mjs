import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { registerTypeScript } from "../test-typescript-loader.mjs";

registerTypeScript();
const require = createRequire(import.meta.url);
const { mockAvailabilityService } = require("./availability.ts");

globalThis.window ??= globalThis;

const request = {
  tenantId: "preview-tenant",
  doctorId: "preview-doctor",
  serviceId: "in-person",
  requestedDate: "2026-04-15",
  timeZone: "Asia/Dhaka",
  slotDurationMinutes: 30,
};

test("mock availability returns labeled available and unavailable fixture slots", async () => {
  const slots = await mockAvailabilityService.getSlots(request, new AbortController().signal);
  assert.ok(slots.some((slot) => slot.status === "available"));
  assert.ok(slots.some((slot) => slot.status === "unavailable"));
});

test("mock availability rejects an aborted request", async () => {
  const controller = new AbortController();
  const pendingRequest = mockAvailabilityService.getSlots(request, controller.signal);
  controller.abort();

  await assert.rejects(pendingRequest, { name: "AbortError" });
});
