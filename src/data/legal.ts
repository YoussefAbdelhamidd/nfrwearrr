export type LegalDoc = "privacy" | "terms" | "cookies";

export type LegalSection = {
  id: string;
  title: string;
  body: string[];
};

export const legalTabs: { id: LegalDoc; label: string; href: string }[] = [
  { id: "privacy", label: "Privacy policy", href: "/privacy" },
  { id: "terms", label: "Terms & Conditions", href: "/terms" },
  { id: "cookies", label: "Cookies", href: "/privacy?tab=cookies" },
];

export const legalDocs: Record<
  LegalDoc,
  { title: string; updated: string; intro?: string; sections: LegalSection[] }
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
          "Privacy questions can be sent to youssef@nfrwear.com or through the contact form on our Contact page at nfrwear.com/contact.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "December 27, 2026",
    intro:
      "These Terms & Conditions set out the rules for using nfrwear.com and for buying NFR Wear products in Egypt, including orders, payment, shipping, and returns.",
    sections: [
      {
        id: "overview",
        title: "Overview & Acceptance of Terms",
        body: [
          "Welcome to NFR Wear. These Terms & Conditions govern your access to and use of the NFR Wear website, nfrwear.com, and every purchase you make from NFR Wear (“NFR Wear”, “we”, “us” or “our”). By browsing the site, creating an account, or placing an order, you confirm that you have read, understood, and agreed to these Terms & Conditions.",
          "If you do not agree with any part of these terms, please do not use the site or place an order. These terms apply to customers shopping with NFR Wear in Egypt and should be read together with our Shipping & Returns information, our FAQ, and our Privacy Policy.",
        ],
      },
      {
        id: "eligibility",
        title: "Eligibility & Account Responsibilities",
        body: [
          "You can shop with NFR Wear as a guest, or create an account using your phone number and a password. Guest checkout is available, and an account lets you track your orders and save your delivery addresses.",
          "You are responsible for keeping your password confidential and for all activity that takes place through your account. Please tell us promptly through our Contact page if you believe your account has been used without your permission.",
          "You must provide accurate, complete, and current contact and delivery details when you create an account or place an order. You must be legally able to enter into a binding contract under Egyptian law; if you are under the legal age, a parent or legal guardian should place the order on your behalf.",
          "We may suspend or close an account that is used fraudulently, that breaches these terms, or that is used to interfere with the operation of the store.",
        ],
      },
      {
        id: "products",
        title: "Products, Sizing, Colors & Availability",
        body: [
          "NFR Wear designs heavyweight streetwear garments, including crewnecks, hoodies, zip-up hoodies, and sweatpants, often released in limited drops. We describe every piece as accurately as possible, but small variations in fabric texture, print placement, or finish can occur between production batches.",
          "We make every effort to display the colors of our products accurately. However, colors may appear slightly different depending on your screen, device settings, and lighting, so a minor difference between the image and the garment you receive is not considered a defect.",
          "Please check the Size Guide and the fit information on each product page before ordering, as sizing can vary between styles. If you are unsure about your size, contact us before placing your order.",
          "All products are subject to availability. Limited drops are produced in limited quantities and may sell out without notice. If an item in your order becomes unavailable after you place it, we will contact you to arrange a suitable alternative, or cancel that item and refund any amount you have already paid for it.",
        ],
      },
      {
        id: "pricing",
        title: "Pricing, Currency & Taxes",
        body: [
          "All prices on nfrwear.com are listed in Egyptian pounds (EGP) and include VAT. The price you pay is the price shown at checkout when you place your order, together with the shipping fee, any cash-on-delivery fee, and any discount that applies to your order.",
          "Shipping fees, the cash-on-delivery fee, and discounts are calculated and displayed at checkout before you confirm your order, so you can review the full total before placing it.",
          "We take care to ensure that all prices are correct. If a product is listed at an incorrect price because of an error, we may cancel the order and refund any payment received, or contact you before dispatch so you can decide whether to proceed at the correct price.",
          "Prices and promotions may change at any time, but changes will not affect orders that have already been confirmed. Mix-and-match bundles, such as our crewneck and sweatpants sets, are charged at the bundle price shown on the bundle page at the time of purchase.",
        ],
      },
      {
        id: "orders",
        title: "Orders & Order Confirmation",
        body: [
          "When you place an order, you are making an offer to buy the selected products. We will show you an order confirmation with your order number, and you can follow your order at any time from the Track Order page.",
          "We may contact you by phone or WhatsApp to confirm your order, delivery address, or payment before dispatch. Please make sure the phone number you provide is correct and reachable.",
          "We reserve the right to refuse or cancel an order if an item is unavailable, if there is a pricing or stock error, if we cannot confirm the order with you, if the delivery details are incomplete or incorrect, or if we reasonably suspect fraud, misuse, or an unauthorized payment. If we cancel an order that you have already paid for, we will refund the amount paid for the cancelled items.",
          "If you need to change or cancel your order, contact us with your order number as soon as possible. Once the order has been packed or shipped, changes may no longer be possible, and our returns process will apply instead.",
        ],
      },
      {
        id: "payment",
        title: "Payment Methods",
        body: [
          "NFR Wear accepts two payment methods: Cash on Delivery and InstaPay. The available payment methods are shown at checkout.",
          "Cash on Delivery: you pay the courier in cash when your order is delivered. A cash-on-delivery fee of EGP 30 is added to the order total and is shown at checkout before you place the order. Please have the exact amount ready for the courier.",
          "InstaPay: after placing your order, transfer the order total to the InstaPay destination shown for your order, then send a screenshot of the transfer on WhatsApp together with your order number. We verify the transfer before preparing your order for dispatch. Please do not send payment to any destination other than the one shown for your order.",
          "An InstaPay order remains pending until the transfer has been verified. If we cannot verify the payment, we may contact you for the correct proof or cancel the order.",
        ],
      },
      {
        id: "shipping",
        title: "Shipping & Delivery",
        body: [
          "We deliver to all 27 governorates of Egypt. Normal delivery is available across Egypt, and Same-Day delivery is available only in the governorates where it is offered at checkout, currently Cairo and Giza, for orders placed before the cutoff time shown at checkout.",
          "Shipping fees depend on your governorate and the delivery method you choose, and are shown at checkout before you confirm your order. Shipping is free on orders over EGP 3,500 within Egypt.",
          "Delivery times shown at checkout and on our Shipping & Returns page are estimates in business days, not guarantees. Delivery may take longer because of courier schedules, public holidays, weather, or an incomplete or incorrect address.",
          "Please make sure that you, or someone on your behalf, can receive the order at the delivery address and can be reached on the phone number you provide. Please inspect your package on delivery where possible.",
          "If a delivery attempt fails, the courier or our team may contact you to arrange another attempt. If the order cannot be delivered after reasonable attempts, or is refused without a valid reason, we may cancel the order. For prepaid InstaPay orders cancelled in this way, we will refund the amount paid for the products; delivery costs already incurred may be deducted where the failed delivery was caused by incorrect details or an unjustified refusal.",
        ],
      },
      {
        id: "returns",
        title: "Returns, Exchanges & Refunds",
        body: [
          "You may request a size exchange within 15 days of delivery. To be eligible, items must be unworn and unwashed, with the original tags attached, and in the original packaging or bag.",
          "Returns and refunds are accepted within 15 days of delivery only if the item has a manufacturing defect or if there was a mistake with your order, such as receiving the wrong item or the wrong size. We do not accept returns or refunds for a change of mind.",
          "To start a return, open your account and submit a return request for the order, or contact us with your order number. We arrange the pickup of the returned items.",
          "Once the returned items arrive and have been checked, the refund is issued within 5–7 days of arrival. Refunds for InstaPay orders are returned through the original payment method, and refunds for Cash on Delivery orders are made by bank transfer or another method we confirm with you.",
          "If you received a defective or damaged item, or an item different from the one you ordered, contact us with your order number and photos of the issue. We will arrange a replacement, an exchange, or a refund as appropriate.",
          "Size exchanges are available for eligible items within 15 days of delivery, subject to stock. Items that have been worn, washed, altered, damaged after delivery, or returned without their original tags may be refused. Nothing in this section limits your statutory rights under Egyptian consumer protection law.",
        ],
      },
      {
        id: "promos",
        title: "Promo Codes & Bundles",
        body: [
          "Promo codes and offers are valid only for the period, products, and conditions stated when they are offered. Unless we state otherwise, one promo code may be used per order, and promo codes have no cash value and cannot be exchanged for cash.",
          "We may refuse or remove a promo code if it has expired, does not apply to the items in your bag, or has been copied, shared, or used in a way that was not intended.",
          "Bundle offers apply only to the pieces and colorways shown for that bundle. If you return part of a bundle, any bundle price or discount may be recalculated, and the items you keep may be charged at their individual prices.",
        ],
      },
      {
        id: "ip",
        title: "Intellectual Property",
        body: [
          "The NFR Wear name and logo, the Eye of Horus and all other Kemet-inspired artwork and graphics, product designs, prints, photography, videos, and written content on nfrwear.com are owned by NFR Wear or used with permission, and are protected by applicable intellectual property laws.",
          "You may not copy, reproduce, modify, distribute, sell, or use any of this content for commercial purposes without our prior written permission. Buying a product does not transfer any intellectual property rights in its designs or artwork.",
        ],
      },
      {
        id: "prohibited",
        title: "Prohibited Uses",
        body: [
          "You agree to use nfrwear.com only for lawful purposes and in line with these terms. You must not:",
          "• Use the site in any way that breaches any applicable law or regulation.",
          "• Attempt to gain unauthorized access to the site, its servers, other customers’ accounts, or any connected systems.",
          "• Interfere with the security or operation of the site, introduce malicious code, or place automated or excessive requests.",
          "• Scrape, copy, or harvest content or data from the site at scale without our permission.",
          "• Place fraudulent orders, or use another person’s account, phone number, or payment details without authorization.",
          "• Impersonate NFR Wear or any other person, or use the site to send unsolicited or harmful communications.",
        ],
      },
      {
        id: "liability",
        title: "Disclaimer & Limitation of Liability",
        body: [
          "We work to keep nfrwear.com available, secure, and accurate. However, we do not guarantee that the site will always be uninterrupted, error-free, or free of harmful components, and we may suspend access for maintenance or updates.",
          "To the fullest extent permitted by Egyptian law, NFR Wear is not liable for any indirect or consequential loss, or for delays or failures caused by events outside our reasonable control, including courier disruptions, network outages, or force majeure events.",
          "Our total liability in connection with any order is limited to the amount you paid for that order. Nothing in these terms excludes or limits any liability that cannot be excluded or limited by law, or any rights you have as a consumer under the Egyptian Consumer Protection Law.",
        ],
      },
      {
        id: "law",
        title: "Governing Law & Disputes",
        body: [
          "These Terms & Conditions, and any dispute arising from them or from your use of nfrwear.com, are governed by the laws of the Arab Republic of Egypt.",
          "If a dispute arises, please contact us first so we can try to resolve it amicably. If it cannot be resolved, the competent courts of the Arab Republic of Egypt will have jurisdiction.",
          "Nothing in these terms affects your statutory rights as a consumer under the Egyptian Consumer Protection Law and its executive regulations.",
        ],
      },
      {
        id: "changes",
        title: "Changes to These Terms & Contact Information",
        body: [
          "We may update these Terms & Conditions from time to time to reflect changes in our services, policies, or legal requirements. The updated version will be posted on this page with a new “Last updated” date, and it applies to orders placed after it is posted.",
          "If you have any questions about these terms, your order, or a return, email us at youssef@nfrwear.com or send us a message through the contact form on our Contact page at nfrwear.com/contact.",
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
