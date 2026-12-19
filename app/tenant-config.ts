import {
  parseIanaTimeZone,
  type IanaTimeZone,
} from "./services/api-contracts";

export type TenantImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Credential = {
  id: string;
  category: string;
  details: string;
  issuingBody?: string;
  registrationNumber?: string;
  verificationStatus: "verified" | "unverified" | "pending";
};

export type ConsultationService = {
  id: string;
  mode: "in-person" | "online";
  title: string;
  description: string;
  fee: { amount: number; currency: string };
  durationMinutes: number;
};

export type Publication = {
  id: string;
  title: string;
  description: string;
  author: string;
  publicationDate?: string;
  cover?: TenantImage;
  purchaseUrl?: string;
  featured: boolean;
};

export type TenantConfig = {
  identity: {
    doctorId: string;
  };
  locale: string;
  brand: {
    name: string;
    shortName: string;
    logo: TenantImage | null;
    colors: {
      primary: string;
      secondary: string;
      accent: string;
    };
    typography: {
      body: "geometric-sans" | "system-sans";
      display: "editorial-serif" | "geometric-sans";
    };
  };
  profile: {
    name: string;
    specialty: string;
    biography: string;
    photo: TenantImage;
    credentials: Credential[];
  };
  navigation: {
    label: string;
    href: string;
    module?: "booking" | "books" | "articles";
  }[];
  services: ConsultationService[];
  booking: {
    enabled: boolean;
    maximumDaysAhead: number;
    cancellationPolicy?: string;
  };
  availability: {
    heading: string;
    schedule: string;
    note: string;
    timeZone: IanaTimeZone;
  };
  chamber: {
    name: string;
    area: string;
    address: string;
    hours: string;
    directionsUrl?: string;
  };
  contact: {
    appointmentsEmail: string;
    phone?: string;
    socialLinks: { label: string; href: string }[];
  };
  publications: {
    books: Publication[];
    articles: Publication[];
  };
  modules: {
    books: boolean;
    articles: boolean;
    testimonials: boolean;
  };
};

// Preview-only values. Replace this object with validated, tenant-scoped data before launch.
const previewTimeZone = parseIanaTimeZone("Asia/Dhaka");
if (!previewTimeZone) throw new Error("Invalid preview IANA time zone configuration.");

export const tenantConfig = {
  // Preview doctor reference only. It does not prove authorization or tenant membership.
  identity: {
    doctorId: "preview-doctor",
  },
  locale: "en-BD",
  brand: {
    name: "Dr. Maya Rahman",
    shortName: "Maya Rahman",
    logo: null,
    colors: {
      primary: "#174f4b",
      secondary: "#edf2ed",
      accent: "#d49a69",
    },
    typography: {
      body: "geometric-sans",
      display: "editorial-serif",
    },
  },
  profile: {
    name: "Dr. Maya Rahman",
    specialty: "Primary care & internal medicine",
    biography:
      "A thoughtful, unhurried approach to everyday health, with clear next steps at every visit.",
    photo: {
      src: "/doctor-portrait.svg",
      alt: "Illustration of a doctor in a white coat",
      width: 620,
      height: 740,
    },
    credentials: [
      {
        id: "qualifications",
        category: "Qualifications",
        details: "To be supplied by the practice",
        verificationStatus: "pending",
      },
      {
        id: "registration",
        category: "Professional registration",
        details: "To be supplied and verified",
        verificationStatus: "pending",
      },
      {
        id: "experience",
        category: "Practice experience",
        details: "To be confirmed by the practice",
        verificationStatus: "unverified",
      },
    ],
  },
  navigation: [
    { label: "About", href: "#doctor" },
    { label: "Services", href: "#services" },
    { label: "Appointments", href: "#booking", module: "booking" },
    { label: "Visit", href: "#visit" },
  ],
  services: [
    {
      id: "in-person",
      mode: "in-person",
      title: "In-person consultation",
      description: "A private visit for new concerns, ongoing care, or a follow-up.",
      fee: { amount: 1200, currency: "BDT" },
      durationMinutes: 20,
    },
    {
      id: "online",
      mode: "online",
      title: "Video consultation",
      description: "Speak with the practice from home, wherever you feel most comfortable.",
      fee: { amount: 900, currency: "BDT" },
      durationMinutes: 20,
    },
  ],
  booking: {
    enabled: true,
    maximumDaysAhead: 30,
    cancellationPolicy: "Sample policy: contact the practice to reschedule or cancel.",
  },
  availability: {
    heading: "Request an appointment",
    schedule: "Example hours: Monday–Friday, 10:00 am–4:00 pm",
    note: "Mock slots for preview only. Times are not live or reserved.",
    timeZone: previewTimeZone,
  },
  chamber: {
    name: "Chamber details",
    area: "Sample location · Dhaka",
    address: "Exact address to be confirmed",
    hours: "Visit times are shared when your appointment is confirmed.",
  },
  contact: {
    appointmentsEmail: "appointments@example.com",
    socialLinks: [],
  },
  publications: {
    books: [],
    articles: [],
  },
  modules: {
    books: false,
    articles: false,
    testimonials: false,
  },
} satisfies TenantConfig;
