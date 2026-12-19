import type { CSSProperties } from "react";
import type { TenantConfig } from "./tenant-config";

type ThemeVariables = CSSProperties & {
  "--brand-primary": string;
  "--brand-on-primary": string;
  "--brand-primary-text": string;
  "--brand-secondary": string;
  "--brand-accent": string;
  "--font-body": string;
  "--font-display": string;
};

const colorFallbacks = {
  primary: "#174f4b",
  secondary: "#edf2ed",
  accent: "#d49a69",
};

const fontFamilies = {
  "geometric-sans": "var(--font-geist-sans), Arial, Helvetica, sans-serif",
  "system-sans": "Arial, Helvetica, sans-serif",
  "editorial-serif": 'Georgia, "Times New Roman", serif',
} as const;

function safeHexColor(value: unknown, fallback: string): string {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
}

function relativeLuminance(color: string): number {
  const channels = color
    .slice(1)
    .match(/.{2}/g)!
    .map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(first: string, second: string): number {
  const values = [relativeLuminance(first), relativeLuminance(second)].sort(
    (a, b) => b - a,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function bestTextColor(background: string, first: string, second: string): string {
  return contrastRatio(background, first) >= contrastRatio(background, second) ? first : second;
}

function blendWithWhite(color: string, amount: number): string {
  const channels = color
    .slice(1)
    .match(/.{2}/g)!
    .map((channel) => Number.parseInt(channel, 16));
  const blended = channels.map((channel) =>
    Math.round(channel + (255 - channel) * amount)
      .toString(16)
      .padStart(2, "0"),
  );

  return `#${blended.join("")}`;
}

function secondarySurface(color: string): string {
  for (let whiteMix = 0; whiteMix <= 1; whiteMix += 0.05) {
    const surface = blendWithWhite(color, whiteMix);
    if (contrastRatio(surface, "#35514a") >= 4.5) return surface;
  }

  return colorFallbacks.secondary;
}

function isFontFamily(value: unknown): value is keyof typeof fontFamilies {
  return typeof value === "string" && Object.hasOwn(fontFamilies, value);
}

export function getTenantThemeVariables(tenant: TenantConfig): ThemeVariables {
  const primary = safeHexColor(tenant.brand.colors.primary, colorFallbacks.primary);
  const secondaryColor = safeHexColor(tenant.brand.colors.secondary, colorFallbacks.secondary);
  const accent = safeHexColor(tenant.brand.colors.accent, colorFallbacks.accent);
  const onPrimary = bestTextColor(primary, "#ffffff", "#14221f");
  const primaryText =
    contrastRatio(primary, "#fbfaf7") >= 4.5 ? primary : "#174f4b";
  const bodyFont = isFontFamily(tenant.brand.typography.body)
    ? tenant.brand.typography.body
    : "geometric-sans";
  const displayFont = isFontFamily(tenant.brand.typography.display)
    ? tenant.brand.typography.display
    : "editorial-serif";

  return {
    "--brand-primary": primary,
    "--brand-on-primary": onPrimary,
    "--brand-primary-text": primaryText,
    "--brand-secondary": secondarySurface(secondaryColor),
    "--brand-accent": accent,
    "--font-body": fontFamilies[bodyFont],
    "--font-display": fontFamilies[displayFont],
  } as ThemeVariables;
}
