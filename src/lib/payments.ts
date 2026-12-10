/**
 * Phase 1 payment copy. Set these in `.env.local` for production.
 * WhatsApp number must be digits only with country code (e.g. 2010xxxxxxx).
 */
export const INSTAPAY_DESTINATION =
  process.env.NEXT_PUBLIC_INSTAPAY_DESTINATION?.trim() ||
  "NFR InstaPay (ask on WhatsApp for the exact destination)";

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim().replace(/\D+/g, "") || "";

export function whatsappProofUrl(orderNumber: string, extra?: string) {
  const lines = [
    `Hi NFR — InstaPay proof for order ${orderNumber}.`,
    extra?.trim() || "",
    "I am attaching the transfer screenshot.",
  ].filter(Boolean);
  const text = encodeURIComponent(lines.join("\n"));
  if (!WHATSAPP_NUMBER) {
    return `https://wa.me/?text=${text}`;
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

export function paymentMethodLabel(method: string) {
  switch (method) {
    case "cod":
      return "Cash on delivery";
    case "instapay":
      return "InstaPay";
    default:
      return method;
  }
}
