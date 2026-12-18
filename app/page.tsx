import {
  ArticlesSection,
  DoctorHero,
  DoctorProfile,
  PublicationsSection,
  ServiceSection,
  TenantFooter,
  TenantHeader,
  VisitSection,
  VisitSteps,
} from "./components/public-site";
import { BookingRequest } from "./components/booking-request";
import { tenantConfig } from "./tenant-config";
import { getTenantThemeVariables } from "./tenant-theme";

export default function Home() {
  return (
    <div className="site-shell" style={getTenantThemeVariables(tenantConfig)}>
      <TenantHeader tenant={tenantConfig} />
      <main>
        <div className="sample-notice" role="note">
          <span className="sample-notice-dot" />
          Preview only — sample profile, prices, and availability. Verify before publishing.
        </div>
        <DoctorHero tenant={tenantConfig} />
        <BookingRequest tenant={tenantConfig} />
        <ServiceSection tenant={tenantConfig} />
        <DoctorProfile tenant={tenantConfig} />
        {tenantConfig.booking.enabled && tenantConfig.services.length > 0 ? <VisitSteps /> : null}
        <PublicationsSection tenant={tenantConfig} />
        <ArticlesSection tenant={tenantConfig} />
        <VisitSection tenant={tenantConfig} />
      </main>
      <TenantFooter tenant={tenantConfig} />
    </div>
  );
}
