import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { TenantConfig } from "../tenant-config";

type IconName = "arrow" | "calendar" | "check" | "clock" | "mail" | "pin";

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    calendar: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M7.5 3v4M16.5 3v4M4 9.5h16" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    pin: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      focusable="false"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

function BrandMark() {
  return (
    <span aria-hidden="true" className="brand-mark">
      <span />
      <span />
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  centered?: boolean;
  id?: string;
}) {
  return (
    <div className={`section-heading${centered ? " section-heading-centered" : ""}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {description ? <p className="section-description">{description}</p> : null}
    </div>
  );
}

export function TenantHeader({ tenant }: { tenant: TenantConfig }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link aria-label={`${tenant.brand.name} home`} className="brand" href="#top">
          <BrandMark />
          <span className="brand-name">{tenant.brand.shortName}</span>
        </Link>

        <nav aria-label="Main navigation" className="desktop-nav">
          {tenant.navigation.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <Link className="button button-small header-cta" href="#booking">
          Request a visit <Icon name="arrow" />
        </Link>

        <details className="mobile-nav">
          <summary aria-label="Open navigation menu">
            <span>Menu</span>
            <span aria-hidden="true" className="menu-glyph">
              <span />
              <span />
            </span>
          </summary>
          <nav aria-label="Mobile navigation" className="mobile-nav-panel">
            {tenant.navigation.map((item) => (
              <Link href={item.href} key={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}

export function DoctorHero({ tenant }: { tenant: TenantConfig }) {
  return (
    <section aria-labelledby="hero-title" className="hero-section" id="top">
      <div className="hero-copy">
        <p className="eyebrow hero-eyebrow">
          <span className="eyebrow-dot" />
          {tenant.profile.specialty}
        </p>
        <h1 id="hero-title">
          Care that feels <em>clear,</em> calm, and personal.
        </h1>
        <p className="hero-description">{tenant.profile.introduction}</p>
        <div className="hero-actions">
          <Link className="button" href="#booking">
            Request an appointment <Icon name="arrow" />
          </Link>
          <Link className="text-link" href="#doctor">
            Meet {tenant.profile.name.split(" ").slice(-2).join(" ")}
            <span aria-hidden="true">↓</span>
          </Link>
        </div>
        <div className="hero-reassurance">
          <span className="reassurance-icon">
            <Icon name="check" />
          </span>
          <p>Consultation options and sample fees, shown upfront.</p>
        </div>
      </div>

      <div className="hero-artwork">
        <div className="portrait-frame">
          <Image
            alt="Illustration of a doctor in a white coat"
            className="doctor-portrait"
            height={740}
            priority
            sizes="(max-width: 760px) 90vw, 46vw"
            src={tenant.brand.portrait}
            width={620}
          />
          <div className="portrait-caption">
            <span className="portrait-caption-mark">
              <BrandMark />
            </span>
            <div>
              <p>{tenant.profile.name}</p>
              <span>{tenant.profile.specialty}</span>
            </div>
          </div>
        </div>
        <div className="portrait-note">
          <span className="note-icon">
            <Icon name="calendar" />
          </span>
          <div>
            <strong>By appointment</strong>
            <span>In-person &amp; online</span>
          </div>
        </div>
        <span aria-hidden="true" className="hero-sparkle sparkle-one">
          ✳
        </span>
        <span aria-hidden="true" className="hero-sparkle sparkle-two">
          ✳
        </span>
      </div>
    </section>
  );
}

export function AppointmentCTA({ tenant }: { tenant: TenantConfig }) {
  return (
    <section aria-labelledby="booking-title" className="booking-section" id="booking">
      <div className="booking-intro">
        <span aria-hidden="true" className="booking-icon">
          <Icon name="calendar" />
        </span>
        <div>
          <p className="eyebrow">A good first step</p>
          <h2 id="booking-title">{tenant.availability.heading}</h2>
          <p>{tenant.availability.schedule}</p>
        </div>
      </div>
      <div className="booking-action">
        <a
          aria-label={`Email ${tenant.brand.name} to request an appointment`}
          className="button button-light"
          href={`mailto:${tenant.contact.appointmentsEmail}?subject=Appointment%20request`}
        >
          Request a time <Icon name="arrow" />
        </a>
        <span>{tenant.availability.note}</span>
      </div>
    </section>
  );
}

export function ServiceSection({ tenant }: { tenant: TenantConfig }) {
  return (
    <section aria-labelledby="services-title" className="section services-section" id="services">
      <div className="services-heading-row">
        <SectionHeading
          description="Choose the kind of visit that works for you. The practice will confirm a time before any appointment is booked."
          eyebrow="Consultations"
          id="services-title"
          title="Care, on your terms."
        />
        <Link className="text-link section-link" href="#booking">
          Ask about a visit <Icon name="arrow" />
        </Link>
      </div>

      <div className="service-grid">
        {tenant.services.map((service, index) => (
          <article className="service-card" key={service.id}>
            <div className="service-card-top">
              <span className="service-number">0{index + 1}</span>
              <span className="service-mode">{service.mode}</span>
            </div>
            <h3>{service.title}</h3>
            <p className="service-description">{service.description}</p>
            <div className="service-meta">
              <div>
                <span>Sample fee</span>
                <strong>{service.fee}</strong>
              </div>
              <div>
                <span>Visit length</span>
                <strong>{service.duration}</strong>
              </div>
            </div>
            <Link
              aria-label={`Request an appointment for ${service.title}`}
              className="service-link"
              href="#booking"
            >
              Request this visit <Icon name="arrow" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export function DoctorProfile({ tenant }: { tenant: TenantConfig }) {
  return (
    <section aria-labelledby="doctor-title" className="section profile-section" id="doctor">
      <div className="profile-copy">
        <SectionHeading
          description="A good consultation starts with listening. Learn about the doctor and the approach to care before you book."
          eyebrow="Meet your doctor"
          id="doctor-title"
          title="Care begins with a conversation."
        />
        <p className="profile-introduction">{tenant.profile.introduction}</p>
        <div className="credential-list">
          {tenant.profile.credentials.map((item) => (
            <div className="credential-item" key={item.label}>
              <span aria-hidden="true" className="credential-check">
                <Icon name="check" />
              </span>
              <div>
                <strong>{item.label}</strong>
                <span>{item.value}</span>
              </div>
            </div>
          ))}
        </div>
        <Link className="text-link" href="#booking">
          Take the first step <Icon name="arrow" />
        </Link>
      </div>
      <aside className="profile-aside">
        <p className="eyebrow profile-approach-label">A thoughtful approach</p>
        <p className="profile-quote">Start with a conversation. Leave with a clear next step.</p>
        <div className="profile-signoff">
          <span className="profile-signoff-mark">
            <BrandMark />
          </span>
          <div>
            <strong>Appointment-based care</strong>
            <span>In-person and online consultations</span>
          </div>
        </div>
        <span aria-hidden="true" className="profile-decoration" />
      </aside>
    </section>
  );
}

export function VisitSteps() {
  const steps = [
    {
      number: "01",
      title: "Choose your visit",
      description: "Decide whether an in-person or online consultation suits you.",
    },
    {
      number: "02",
      title: "Send a request",
      description: "Share a preferred time with the practice by email.",
    },
    {
      number: "03",
      title: "Wait for confirmation",
      description: "The practice will confirm availability before your visit is booked.",
    },
  ];

  return (
    <section aria-labelledby="steps-title" className="steps-section">
      <div className="section steps-section-inner">
        <SectionHeading
          centered
          description="A straightforward way to get started—without creating an account."
          eyebrow="What to expect"
          id="steps-title"
          title="Three simple steps."
        />
        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <span aria-hidden="true" className="step-rule" />
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function VisitSection({ tenant }: { tenant: TenantConfig }) {
  return (
    <section aria-labelledby="visit-title" className="section visit-section" id="visit">
      <div className="visit-copy">
        <SectionHeading
          description="Planning your visit? Get in touch before you travel. The exact chamber address and visit hours will be confirmed by the practice."
          eyebrow="Find us"
          title="A clear next step, wherever you are."
        />
        <a
          className="button"
          href={`mailto:${tenant.contact.appointmentsEmail}?subject=Chamber%20details`}
        >
          Ask for chamber details <Icon name="arrow" />
        </a>
      </div>

      <div className="location-card">
        <div aria-hidden="true" className="location-visual">
          <span className="map-grid map-grid-one" />
          <span className="map-grid map-grid-two" />
          <span className="map-road road-one" />
          <span className="map-road road-two" />
          <span className="map-road road-three" />
          <span className="map-pin">
            <Icon name="pin" />
          </span>
          <span className="map-label">{tenant.chamber.area}</span>
        </div>
        <div className="location-details">
          <div className="location-heading">
            <span className="location-icon">
              <Icon name="pin" />
            </span>
            <div>
              <p className="eyebrow">Chamber</p>
              <h3 id="visit-title">{tenant.chamber.name}</h3>
            </div>
          </div>
          <p className="location-address">{tenant.chamber.address}</p>
          <div className="location-hours">
            <Icon name="clock" />
            <span>{tenant.chamber.hours}</span>
          </div>
          <a
            className="location-email"
            href={`mailto:${tenant.contact.appointmentsEmail}?subject=Chamber%20details`}
          >
            <Icon name="mail" /> {tenant.contact.appointmentsEmail}
          </a>
        </div>
      </div>
    </section>
  );
}

export function TenantFooter({ tenant }: { tenant: TenantConfig }) {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link aria-label={`${tenant.brand.name} home`} className="brand footer-brand" href="#top">
          <BrandMark />
          <span className="brand-name">{tenant.brand.shortName}</span>
        </Link>
        <p className="footer-note">
          Thoughtful care starts with a conversation. Contact the practice to request a visit.
        </p>
        <a
          className="footer-contact"
          href={`mailto:${tenant.contact.appointmentsEmail}?subject=Appointment%20request`}
        >
          Request an appointment <Icon name="arrow" />
        </a>
      </div>
      <div className="footer-bottom">
        <span>© {tenant.brand.name}</span>
        <span className="footer-disclaimer">
          Sample website content — verify all practice details before publishing.
        </span>
        <Link href="#top">Back to top ↑</Link>
      </div>
    </footer>
  );
}
