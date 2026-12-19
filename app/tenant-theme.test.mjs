import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { registerTypeScript } from "./test-typescript-loader.mjs";

registerTypeScript();
const require = createRequire(import.meta.url);
const { tenantConfig } = require("./tenant-config.ts");
const { getTenantThemeVariables } = require("./tenant-theme.ts");

function luminance(hex) {
  return hex.slice(1).match(/.{2}/g).map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("invalid tenant colors and fonts safely fall back to the design defaults", () => {
  const tenant = structuredClone(tenantConfig);
  tenant.brand.colors.primary = "url(javascript:alert(1))";
  tenant.brand.colors.secondary = null;
  tenant.brand.colors.accent = 17;
  tenant.brand.typography.body = "external-font";
  tenant.brand.typography.display = null;

  const variables = getTenantThemeVariables(tenant);
  assert.equal(variables["--brand-primary"], "#174f4b");
  assert.equal(variables["--brand-secondary"], "#edf2ed");
  assert.equal(variables["--brand-accent"], "#d49a69");
  assert.equal(variables["--font-body"], "var(--font-geist-sans), Arial, Helvetica, sans-serif");
  assert.equal(variables["--font-display"], 'Georgia, "Times New Roman", serif');
});

test("tenant primary and secondary colors retain readable text contrast", () => {
  const tenant = structuredClone(tenantConfig);
  tenant.brand.colors.primary = "#ffffff";
  tenant.brand.colors.secondary = "#000000";
  const variables = getTenantThemeVariables(tenant);

  assert.ok(contrast("#ffffff", variables["--brand-on-primary"]) >= 4.5);
  assert.ok(contrast("#fbfaf7", variables["--brand-primary-text"]) >= 4.5);
  assert.ok(contrast("#35514a", variables["--brand-secondary"]) >= 4.5);
});
