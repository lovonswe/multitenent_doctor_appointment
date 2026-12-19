import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { registerTypeScript } from "../test-typescript-loader.mjs";

registerTypeScript();
const require = createRequire(import.meta.url);
const { isDateWithinBookingWindow, validatePatientBookingDetails } = require("./booking.ts");

test("patient validation rejects missing and invalid public booking details", () => {
  assert.deepEqual(validatePatientBookingDetails({ name: " ", phone: "" }), {
    name: "Enter the patient's name (at least 2 characters).",
    phone: "Enter a valid phone number, including its country code if needed.",
  });
  assert.equal(
    validatePatientBookingDetails({ name: "A", phone: "12abc" }).name,
    "Enter the patient's name (at least 2 characters).",
  );
  assert.equal(
    validatePatientBookingDetails({ name: "Sam", phone: "12abc" }).phone,
    "Enter a valid phone number, including its country code if needed.",
  );
  assert.deepEqual(validatePatientBookingDetails({ name: "  Sam  ", phone: "+880 1712-345678" }), {});
});

test("booking date validation accepts the configured window boundaries only", () => {
  assert.equal(isDateWithinBookingWindow("2026-04-15", "2026-04-15", 30), true);
  assert.equal(isDateWithinBookingWindow("2026-05-15", "2026-04-15", 30), true);
  assert.equal(isDateWithinBookingWindow("2026-05-16", "2026-04-15", 30), false);
  assert.equal(isDateWithinBookingWindow("2026-04-14", "2026-04-15", 30), false);
  assert.equal(isDateWithinBookingWindow("2026-02-30", "2026-02-01", 30), false);
  assert.equal(isDateWithinBookingWindow("2026-02-01", "invalid", 30), false);
  assert.equal(isDateWithinBookingWindow("2026-04-15", "2026-04-15", -1), false);
  assert.equal(isDateWithinBookingWindow("2026-04-15", "2026-04-15", Number.MAX_VALUE), false);
});
