export type FaqCategory =
  | "orders"
  | "shipping"
  | "payment"
  | "returns"
  | "sizing"
  | "account";

export type FaqItem = {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
};

export const faqCategories: { id: FaqCategory; label: string }[] = [
  { id: "orders", label: "Orders" },
  { id: "shipping", label: "Shipping" },
  { id: "payment", label: "Payment & COD" },
  { id: "returns", label: "Returns" },
  { id: "sizing", label: "Sizing" },
  { id: "account", label: "Account" },
];

export const faqItems: FaqItem[] = [
  {
    id: "ship-when",
    category: "orders",
    question: "When will my order ship?",
    answer:
      "Orders placed before 1 PM Cairo time ship the same business day. You’ll get a tracking link by email as soon as it leaves us. (Placeholder answer)",
  },
  {
    id: "cod-how",
    category: "payment",
    question: "How does cash on delivery work?",
    answer:
      "Pay the courier when your order arrives. A small COD fee applies and is shown at checkout before you place the order.",
  },
  {
    id: "change-order",
    category: "orders",
    question: "Can I change or cancel my order?",
    answer:
      "If the order hasn’t packed yet, contact us with your order number. Once it’s packed or shipped, we’ll help with a return instead.",
  },
  {
    id: "track",
    category: "orders",
    question: "How do I track my order?",
    answer:
      "Use the tracking link in your confirmation email, or open Track Order and enter your token / order number.",
  },
  {
    id: "payments",
    category: "payment",
    question: "What payment methods do you accept?",
    answer:
      "Cash on delivery, mobile wallet, and card (provider-ready). Available methods may vary by governorate.",
  },
  {
    id: "free-ship",
    category: "shipping",
    question: "When is shipping free?",
    answer: "Free standard shipping on orders over EGP 3,500 within Egypt.",
  },
  {
    id: "intl",
    category: "shipping",
    question: "Do you ship internationally?",
    answer:
      "International express is listed on Shipping & Returns. Duties and timelines are placeholders until logistics are confirmed.",
  },
  {
    id: "return-window",
    category: "returns",
    question: "How long do I have to return?",
    answer:
      "30 days from delivery for unworn items with tags. Start a return from your account or contact support with your order number.",
  },
  {
    id: "fit",
    category: "sizing",
    question: "How do NFR pieces fit?",
    answer:
      "Every NFR piece is cut oversized. Size down for a regular fit, or use the Fit Finder on product pages and the Size Guide.",
  },
  {
    id: "account-guest",
    category: "account",
    question: "Do I need an account to order?",
    answer:
      "No — guest checkout works. Create an account anytime to track orders and save addresses faster.",
  },
];
