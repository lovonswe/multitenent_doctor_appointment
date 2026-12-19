import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { registerTypeScript } from "../test-typescript-loader.mjs";

registerTypeScript();
const require = createRequire(import.meta.url);
const { parseIanaTimeZone } = require("./api-contracts.ts");

test("timezone contract accepts named IANA zones and rejects offsets or unknown values", () => {
  assert.equal(parseIanaTimeZone("Asia/Dhaka"), "Asia/Dhaka");
  assert.equal(parseIanaTimeZone("UTC"), "UTC");
  assert.equal(parseIanaTimeZone("+06:00"), null);
  assert.equal(parseIanaTimeZone("GMT+6"), null);
  assert.equal(parseIanaTimeZone("Asia/NotARealZone"), null);
  assert.equal(parseIanaTimeZone(" Asia/Dhaka"), null);
});
