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

function safeHexColor(value: string, fallback: string): string {
  return /^#[\da-f]{6}$/i.test(value) ? value : fallback;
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

export function getTenantThemeVariables(tenant: TenantConfig): ThemeVariables {
  const primary = safeHexColor(tenant.brand.colors.primary, colorFallbacks.primary);
  const secondary = safeHexColor(tenant.brand.colors.secondary, colorFallbacks.secondary);
  const accent = safeHexColor(tenant.brand.colors.accent, colorFallbacks.accent);
  const onPrimary = bestTextColor(primary, "#ffffff", "#14221f");
  const primaryText =
    contrastRatio(primary, "#fbfaf7") >= 4.5 ? primary : "#174f4b";

  return {
    "--brand-primary": primary,
    "--brand-on-primary": onPrimary,
    "--brand-primary-text": primaryText,
    "--brand-secondary": secondary,
    "--brand-accent": accent,
    "--font-body": fontFamilies[tenant.brand.typography.body],
    "--font-display": fontFamilies[tenant.brand.typography.display],
  } as ThemeVariables;
}
