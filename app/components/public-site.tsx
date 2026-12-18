import Image from "next/image";
import Link from "next/link";
import { Icon } from "../_components/icon";
import type { Publication, TenantConfig } from "../tenant-config";

function BrandMark({ tenant }: { tenant: TenantConfig }) {
  if (tenant.brand.logo) {
    return (
      <Image
        alt={tenant.brand.logo.alt}
        className="tenant-logo"
        height={tenant.brand.logo.height}
        src={tenant.brand.logo.src}
        unoptimized
        width={tenant.brand.logo.width}
      />
    );
  }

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
  const navigation = tenant.navigation.filter((item) => {
    if (item.module === "booking") {
      return tenant.booking.enabled && tenant.services.length > 0;
    }
    if (item.module === "books") {
      return tenant.modules.books && tenant.publications.books.length > 0;
    }
    if (item.module === "articles") {
      return tenant.modules.articles && tenant.publications.articles.length > 0;
    }
    return true;
  });
  const canRequestAppointments = tenant.booking.enabled && tenant.services.length > 0;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link aria-label={`${tenant.brand.name} home`} className="brand" href="#top">
          <BrandMark tenant={tenant} />
          <span className="brand-name">{tenant.brand.shortName}</span>
        </Link>

        <nav aria-label="Main navigation" className="desktop-nav">
          {navigation.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        {canRequestAppointments ? (
          <Link
            aria-label="Request an appointment"
            className="button button-small header-cta"
            href="#booking"
          >
            <span className="header-cta-label">Request a visit</span> <Icon name="arrow" />
          </Link>
        ) : (
          <a className="button button-small header-cta" href={`mailto:${tenant.contact.appointmentsEmail}`}>
            Contact practice
          </a>
        )}

        <details className="mobile-nav">
          <summary aria-label="Open navigation menu">
            <span>Menu</span>
            <span aria-hidden="true" className="menu-glyph">
              <span />
              <span />
            </span>
          </summary>
          <nav aria-label="Mobile navigation" className="mobile-nav-panel">
            {navigation.map((item) => (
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
  const canRequestAppointments = tenant.booking.enabled && tenant.services.length > 0;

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
        <p className="hero-description">{tenant.profile.biography}</p>
        <div className="hero-actions">
          {canRequestAppointments ? (
            <Link className="button" href="#booking">
              Request an appointment <Icon name="arrow" />
            </Link>
          ) : (
            <a className="button" href={`mailto:${tenant.contact.appointmentsEmail}`}>
              Contact the practice <Icon name="arrow" />
            </a>
          )}
          <Link className="text-link" href="#doctor">
            Meet {tenant.profile.name}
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
            alt={tenant.profile.photo.alt}
            className="doctor-portrait"
            height={tenant.profile.photo.height}
            priority
            sizes="(max-width: 760px) 90vw, 46vw"
            src={tenant.profile.photo.src}
            unoptimized
            width={tenant.profile.photo.width}
          />
          <div className="portrait-caption">
            <span className="portrait-caption-mark">
              <BrandMark tenant={tenant} />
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

export function ServiceSection({ tenant }: { tenant: TenantConfig }) {
  if (tenant.services.length === 0) return null;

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
              <span className="service-mode">
                {service.mode === "online" ? "Online" : "At the chamber"}
              </span>
            </div>
            <h3>{service.title}</h3>
            <p className="service-description">{service.description}</p>
            <div className="service-meta">
              <div>
                <span>Sample fee</span>
                <strong>
                  {new Intl.NumberFormat(tenant.locale, {
                    style: "currency",
                    currency: service.fee.currency,
                    maximumFractionDigits: 0,
                  }).format(service.fee.amount)}
                </strong>
              </div>
              <div>
                <span>Visit length</span>
                <strong>About {service.durationMinutes} minutes</strong>
              </div>
            </div>
            {tenant.booking.enabled && tenant.services.length > 0 ? (
              <Link
                aria-label={`Request an appointment for ${service.title}`}
                className="service-link"
                href="#booking"
              >
                Request this visit <Icon name="arrow" />
              </Link>
            ) : null}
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
        <p className="profile-introduction">{tenant.profile.biography}</p>
        <div className="credential-list">
          {tenant.profile.credentials.map((item) => (
            <div className="credential-item" key={item.id}>
              <span
                className={`credential-status credential-status-${item.verificationStatus}`}
              >
                {item.verificationStatus === "verified" ? <Icon name="check" /> : null}
                {item.verificationStatus === "verified"
                  ? "Verified"
                  : item.verificationStatus === "unverified"
                    ? "Unverified"
                    : "Pending verification"}
              </span>
              <div>
                <strong>{item.category}</strong>
                <span>{item.details}</span>
                {item.issuingBody ? <span>{item.issuingBody}</span> : null}
                {item.registrationNumber ? (
                  <span>Registration number: {item.registrationNumber}</span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        {tenant.booking.enabled && tenant.services.length > 0 ? (
          <Link className="text-link" href="#booking">
            Take the first step <Icon name="arrow" />
          </Link>
        ) : null}
      </div>
      <aside className="profile-aside">
        <p className="eyebrow profile-approach-label">A thoughtful approach</p>
        <p className="profile-quote">Start with a conversation. Leave with a clear next step.</p>
        <div className="profile-signoff">
          <span className="profile-signoff-mark">
            <BrandMark tenant={tenant} />
          </span>
          <div>
            <strong>Appointment-based care</strong>
            <span>{tenant.services.map((service) => service.title).join(" · ")}</span>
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
      description: "Choose an in-person or online consultation and a preferred time.",
    },
    {
      number: "02",
      title: "Send a request",
      description: "Share only your name and contact number.",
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
          description="The practice will confirm a time before any appointment is booked."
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
        <a className="button" href={`mailto:${tenant.contact.appointmentsEmail}?subject=Chamber%20details`}>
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
          {tenant.contact.phone ? (
            <a className="location-email" href={`tel:${tenant.contact.phone}`}>
              <Icon name="clock" /> {tenant.contact.phone}
            </a>
          ) : null}
          {tenant.chamber.directionsUrl ? (
            <a
              className="location-email"
              href={tenant.chamber.directionsUrl}
              rel="noreferrer"
              target="_blank"
            >
              <Icon name="pin" /> Directions
            </a>
          ) : null}
          {tenant.contact.socialLinks.map((socialLink) => (
            <a
              className="location-email"
              href={socialLink.href}
              key={socialLink.label}
              rel="noreferrer"
              target="_blank"
            >
              {socialLink.label}
            </a>
          ))}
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
          <BrandMark tenant={tenant} />
          <span className="brand-name">{tenant.brand.shortName}</span>
        </Link>
        <p className="footer-note">
          Thoughtful care starts with a conversation. Contact the practice to request a visit.
        </p>
        {tenant.booking.enabled && tenant.services.length > 0 ? (
          <a className="footer-contact" href="#booking">
            Request an appointment <Icon name="arrow" />
          </a>
        ) : (
          <a className="footer-contact" href={`mailto:${tenant.contact.appointmentsEmail}`}>
            Contact the practice <Icon name="arrow" />
          </a>
        )}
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

function PublicationCard({
  publication,
  kind,
  locale,
}: {
  publication: Publication;
  kind: "book" | "article";
  locale: string;
}) {
  return (
    <article className={`publication-card publication-card-${kind}`}>
      {kind === "book" ? (
        <div className="publication-cover">
          {publication.cover ? (
            <Image
              alt={publication.cover.alt}
              className="publication-cover-image"
              height={publication.cover.height}
              src={publication.cover.src}
              unoptimized
              width={publication.cover.width}
            />
          ) : (
            <div aria-hidden="true" className="publication-cover-fallback">
              <span>Publication</span>
              <strong>{publication.title}</strong>
              <span>{publication.author}</span>
            </div>
          )}
          {publication.featured ? <span className="featured-label">Featured</span> : null}
        </div>
      ) : null}
      <div className="publication-copy">
        {kind === "article" ? <p className="eyebrow">Article</p> : null}
        <h3>{publication.title}</h3>
        <p className="publication-byline">By {publication.author}</p>
        <p className="publication-description">{publication.description}</p>
        {publication.publicationDate ? (
          <time className="publication-date" dateTime={publication.publicationDate}>
            {new Date(`${publication.publicationDate}T12:00:00`).toLocaleDateString(locale, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
        ) : null}
        {publication.purchaseUrl ? (
          <a
            className="publication-link"
            href={publication.purchaseUrl}
            rel="noreferrer"
            target="_blank"
          >
            {kind === "book" ? "View purchase options" : "Read article"}{" "}
            <Icon name="arrow" />
          </a>
        ) : null}
      </div>
    </article>
  );
}

export function PublicationsSection({ tenant }: { tenant: TenantConfig }) {
  if (!tenant.modules.books || tenant.publications.books.length === 0) return null;

  return (
    <section aria-labelledby="publications-title" className="section publications-section">
      <SectionHeading
        description="Books and publications shared by the practice."
        eyebrow="From the practice"
        id="publications-title"
        title="Books &amp; publications"
      />
      <div className="publication-grid">
        {tenant.publications.books.map((publication) => (
          <PublicationCard
            key={publication.id}
            kind="book"
            locale={tenant.locale}
            publication={publication}
          />
        ))}
      </div>
    </section>
  );
}

export function ArticlesSection({ tenant }: { tenant: TenantConfig }) {
  if (!tenant.modules.articles || tenant.publications.articles.length === 0) return null;

  return (
    <section aria-labelledby="articles-title" className="section articles-section">
      <SectionHeading
        description="Educational writing from the practice."
        eyebrow="Read & learn"
        id="articles-title"
        title="Articles"
      />
      <div className="article-grid">
        {tenant.publications.articles.map((publication) => (
          <PublicationCard
            key={publication.id}
            kind="article"
            locale={tenant.locale}
            publication={publication}
          />
        ))}
      </div>
    </section>
  );
}
