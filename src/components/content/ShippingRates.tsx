"use client";

import type { EgyptShippingZone } from "@/lib/checkout";
import { useI18n } from "@/lib/i18n";

function amount(value: number, isArabic: boolean) {
  const n = value.toLocaleString("en-US");
  return isArabic ? `${n} ج.م` : `EGP ${n}`;
}

function deliveryTime(zone: EgyptShippingZone, isArabic: boolean) {
  if (!isArabic) return zone.normal_eta;
  return zone.normal_eta
    .replace(/business days?/gi, "أيام عمل")
    .replace(/\bdays?\b/gi, "أيام");
}

export function ShippingRates({ zones }: { zones: EgyptShippingZone[] }) {
  const { lang } = useI18n();
  const isArabic = lang === "ar";
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[640px] text-start">
        <thead>
          <tr className="border-b border-line nfr-label text-fg-3">
            <th className="py-3 pe-4 font-normal text-start">Region</th>
            <th className="py-3 pe-4 font-normal text-start">Method</th>
            <th className="py-3 pe-4 font-normal text-start">Delivery time</th>
            <th className="py-3 font-normal text-start">Cost</th>
          </tr>
        </thead>
        <tbody data-no-translate>
          {zones.map((zone) => (
            <tr key={zone.code} className="border-b border-line text-sm">
              <td className="py-4 pe-4 text-fg-1">
                {isArabic ? zone.name_ar || zone.name : zone.name}
              </td>
              <td className="py-4 pe-4 text-fg-2">{isArabic ? "عادي" : "Standard"}</td>
              <td className="py-4 pe-4 text-fg-2">{deliveryTime(zone, isArabic)}</td>
              <td className="py-4 text-fg-1">
                {amount(zone.normal_fee, isArabic)}
                {zone.free_shipping_threshold !== null
                  ? isArabic
                    ? ` · مجاني للطلبات فوق ${amount(zone.free_shipping_threshold, true)}`
                    : ` · free over ${amount(zone.free_shipping_threshold, false)}`
                  : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
