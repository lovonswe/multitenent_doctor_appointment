import type { CSSProperties } from "react";
import {
  AppointmentCTA,
  DoctorHero,
  DoctorProfile,
  ServiceSection,
  TenantFooter,
  TenantHeader,
  VisitSection,
  VisitSteps,
} from "./components/public-site";
import { tenantConfig } from "./tenant-config";

export default function Home() {
  return (
    <div
      className="site-shell"
      style={
        {
          "--brand-primary": tenantConfig.brand.primary,
          "--brand-accent": tenantConfig.brand.accent,
        } as CSSProperties
      }
    >
      <TenantHeader tenant={tenantConfig} />
      <main>
        <div className="sample-notice" role="note">
          <span className="sample-notice-dot" />
          Preview only — sample profile, prices, and availability. Verify before publishing.
        </div>
        <DoctorHero tenant={tenantConfig} />
        <AppointmentCTA tenant={tenantConfig} />
        <ServiceSection tenant={tenantConfig} />
        <DoctorProfile tenant={tenantConfig} />
        <VisitSteps />
        {tenantConfig.modules.books ? (
          <section aria-label="Books and publications" className="optional-module">
            <div className="section">
              <p className="eyebrow">From the practice</p>
              <h2>Books &amp; publications</h2>
            </div>
          </section>
        ) : null}
        <VisitSection tenant={tenantConfig} />
      </main>
      <TenantFooter tenant={tenantConfig} />
    </div>
  );
}
