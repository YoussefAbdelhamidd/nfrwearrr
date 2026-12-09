export type LegalDoc = "privacy" | "terms" | "cookies";

export type LegalSection = {
  id: string;
  title: string;
  body: string[];
};

export const legalTabs: { id: LegalDoc; label: string; href: string }[] = [
  { id: "privacy", label: "Privacy policy", href: "/privacy" },
  { id: "terms", label: "Terms of service", href: "/terms" },
  { id: "cookies", label: "Cookies", href: "/privacy?tab=cookies" },
];

export const legalDocs: Record<
  LegalDoc,
  { title: string; updated: string; sections: LegalSection[] }
> = {
  privacy: {
    title: "Privacy policy",
    updated: "Placeholder date",
    sections: [
      {
        id: "collect",
        title: "Information we collect",
        body: [
          "Short paragraphs, 16 px body on 1.7 line-height, 680 px max measure. We collect account details, order information, and device data needed to run the store.",
          "Replace this placeholder with verified legal copy before launch.",
        ],
      },
      {
        id: "use",
        title: "How we use it",
        body: [
          "We use your information to fulfill orders, prevent fraud, improve the storefront, and send messages you’ve opted into.",
        ],
      },
      {
        id: "cookies",
        title: "Cookies",
        body: [
          "Essential cookies keep your bag and session working. Analytics cookies help us understand what works — you can change that choice anytime in Cookie settings.",
        ],
      },
      {
        id: "sharing",
        title: "Sharing",
        body: [
          "We share data with payment, shipping, and infrastructure partners only as needed to operate NFR. We do not sell personal data.",
        ],
      },
      {
        id: "rights",
        title: "Your rights",
        body: [
          "You can request access, correction, or deletion of your account data. Contact customer care with the email on your account.",
        ],
      },
      {
        id: "contact",
        title: "Contact",
        body: [
          "Privacy questions go to the same customer care channel listed on Contact. Placeholder until a dedicated address is verified.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of service",
    updated: "Placeholder date",
    sections: [
      {
        id: "use",
        title: "Using the store",
        body: [
          "By shopping at NFR you agree to these terms. Products, pricing, and availability can change. Placeholder legal copy.",
        ],
      },
      {
        id: "orders",
        title: "Orders & payment",
        body: [
          "An order is an offer to buy. We may refuse or cancel orders for stock, pricing, or fraud reasons. COD and card rules are shown at checkout.",
        ],
      },
      {
        id: "returns",
        title: "Returns",
        body: [
          "Returns follow the Shipping & Returns policy. Unworn items with tags within the stated window are eligible unless marked final sale.",
        ],
      },
      {
        id: "ip",
        title: "Intellectual property",
        body: [
          "NFR marks, imagery, and site content are owned by NFR Wear. Don’t reuse them without permission.",
        ],
      },
      {
        id: "liability",
        title: "Liability",
        body: [
          "Placeholder limitation of liability. Replace with counsel-approved language before launch.",
        ],
      },
      {
        id: "contact",
        title: "Contact",
        body: [
          "Questions about these terms: use the Contact form or the email published on that page.",
        ],
      },
    ],
  },
  cookies: {
    title: "Cookies",
    updated: "Placeholder date",
    sections: [
      {
        id: "essential",
        title: "Essential cookies",
        body: [
          "Required to run the storefront — session, bag, and security. These stay on.",
        ],
      },
      {
        id: "analytics",
        title: "Analytics",
        body: [
          "Help us measure what works. Optional — change anytime in Cookie settings.",
        ],
      },
      {
        id: "marketing",
        title: "Marketing",
        body: [
          "Used for drop reminders and Inner Circle campaigns when you opt in. Placeholder until vendors are confirmed.",
        ],
      },
      {
        id: "manage",
        title: "Managing cookies",
        body: [
          "Use Cookie settings in the footer or the banner on first visit. Clearing browser storage resets your choice.",
        ],
      },
    ],
  },
};
