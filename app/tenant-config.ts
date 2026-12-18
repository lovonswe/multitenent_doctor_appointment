export type TenantConfig = {
  brand: {
    name: string;
    shortName: string;
    primary: string;
    accent: string;
    portrait: string;
  };
  profile: {
    name: string;
    specialty: string;
    introduction: string;
    credentials: { label: string; value: string }[];
  };
  navigation: { label: string; href: string }[];
  services: {
    id: string;
    mode: string;
    title: string;
    description: string;
    fee: string;
    duration: string;
  }[];
  availability: {
    heading: string;
    schedule: string;
    note: string;
  };
  chamber: {
    name: string;
    area: string;
    address: string;
    hours: string;
  };
  contact: {
    appointmentsEmail: string;
  };
  modules: {
    books: boolean;
    articles: boolean;
    testimonials: boolean;
  };
};

// Preview-only values. Replace this object with validated, tenant-scoped data before launch.
export const tenantConfig = {
  brand: {
    name: "Dr. Maya Rahman",
    shortName: "Maya Rahman",
    primary: "#174f4b",
    accent: "#d49a69",
    portrait: "/doctor-portrait.svg",
  },
  profile: {
    name: "Dr. Maya Rahman",
    specialty: "Primary care & internal medicine",
    introduction:
      "A thoughtful, unhurried approach to everyday health, with clear next steps at every visit.",
    credentials: [
      { label: "Qualifications", value: "To be added after verification" },
      { label: "Professional registration", value: "To be added after verification" },
      { label: "Practice experience", value: "To be confirmed by the practice" },
    ],
  },
  navigation: [
    { label: "About", href: "#doctor" },
    { label: "Services", href: "#services" },
    { label: "Appointments", href: "#booking" },
    { label: "Visit", href: "#visit" },
  ],
  services: [
    {
      id: "in-person",
      mode: "At the chamber",
      title: "In-person consultation",
      description: "A private visit for new concerns, ongoing care, or a follow-up.",
      fee: "৳1,200",
      duration: "About 20 minutes",
    },
    {
      id: "online",
      mode: "Online",
      title: "Video consultation",
      description: "Speak with the practice from home, wherever you feel most comfortable.",
      fee: "৳900",
      duration: "About 20 minutes",
    },
  ],
  availability: {
    heading: "Appointments by request",
    schedule: "Sample hours: Monday–Friday, 10:00 am–4:00 pm",
    note: "Hours and availability are examples and must be confirmed by the practice.",
  },
  chamber: {
    name: "Chamber details",
    area: "Sample location · Dhaka",
    address: "Exact address to be confirmed",
    hours: "Visit times are shared when your appointment is confirmed.",
  },
  contact: {
    appointmentsEmail: "appointments@example.com",
  },
  modules: {
    books: false,
    articles: false,
    testimonials: false,
  },
} satisfies TenantConfig;
